import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { GoogleGenAI, Type } from "@google/genai";
import { PokemonData } from "@/types";

const prisma = new PrismaClient();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { action, pokemonName, imageBase64, mimeType } = await req.json();

    // 1. CAMERA IDENTIFICATION (VISION PASS)
    if (action === "identify") {
      const visionResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { inlineData: { mimeType: mimeType || "image/jpeg", data: imageBase64 } },
          { text: "Identify the Pokémon in this image. Return strictly JSON with the lowercased name." },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
            },
            required: ["name"],
          },
        },
      });

      const parsed = JSON.parse(visionResponse.text!);
      return resolveAndRetrieve(parsed.name.toLowerCase());
    }

    // 2. TEXT SEARCH PASS
    if (action === "search" && pokemonName) {
      return resolveAndRetrieve(pokemonName.toLowerCase().trim());
    }

    return NextResponse.json({ error: "Invalid request action" }, { status: 400 });
  } catch (err: any) {
    console.error("API Error:", err);
    return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
  }
}

async function resolveAndRetrieve(name: string) {
  // A. Check Supabase DB via Prisma
  const dbRecord = await prisma.pokemon.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (dbRecord) {
    return NextResponse.json(dbRecord);
  }

  // B. Try PokéAPI
  try {
    const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (pokeRes.ok) {
      const p = await pokeRes.json();
      const formattedData: Omit<PokemonData, "id"> = {
        name: p.name,
        height: p.height,
        weight: p.weight,
        abilities: p.abilities.map((a: any) => a.ability.name),
        types: p.types.map((t: any) => t.type.name),
        imageUrl: p.sprites.other?.["official-artwork"]?.front_default || p.sprites.front_default,
        habitat: "Known throughout various regions in the Pokémon world.",
        lore: `A wild ${p.name} appears in various ecosystems suited to its elemental affinity.`,
        speechText: `This is ${p.name}. It is a ${p.types.map((t: any) => t.type.name).join(" and ")} type Pokémon.`,
      };

      const saved = await prisma.pokemon.create({
        data: { ...formattedData, pokeapiId: p.id },
      });
      return NextResponse.json(saved);
    }
  } catch (err) {
    console.warn("PokéAPI miss, falling back to Gemini generation...");
  }

  // C. Gemini Direct Fallback & Supabase Push
  const fallbackResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        text: `Generate a complete Pokédex entry for the Pokémon named "${name}". Return structured JSON with height (in decimetres), weight (in hectograms), abilities, types, habitat details, species lore, and a concise 2-sentence speech script. Provide a reliable public artwork PNG URL if available.`,
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          height: { type: Type.NUMBER },
          weight: { type: Type.NUMBER },
          abilities: { type: Type.ARRAY, items: { type: Type.STRING } },
          types: { type: Type.ARRAY, items: { type: Type.STRING } },
          imageUrl: { type: Type.STRING },
          habitat: { type: Type.STRING },
          lore: { type: Type.STRING },
          speechText: { type: Type.STRING },
        },
        required: ["name", "height", "weight", "abilities", "types", "imageUrl", "habitat", "lore", "speechText"],
      },
    },
  });

  const generated = JSON.parse(fallbackResponse.text!);
  const fallbackArtwork = generated.imageUrl || "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png";

  const newDbEntry = await prisma.pokemon.create({
    data: {
      name: generated.name.toLowerCase(),
      height: generated.height || 10,
      weight: generated.weight || 100,
      abilities: generated.abilities || ["Unknown"],
      types: generated.types || ["Unknown"],
      imageUrl: fallbackArtwork,
      habitat: generated.habitat,
      lore: generated.lore,
      speechText: generated.speechText,
    },
  });

  return NextResponse.json(newDbEntry);
}