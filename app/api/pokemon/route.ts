import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { GoogleGenAI, Type } from "@google/genai";

const prisma = new PrismaClient();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const GITHUB_POKEBALL_ICON = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, pokemonName, imageBase64, mimeType } = body;

    if (action === "identify" && imageBase64) {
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
      return await resolveAndRetrieve(parsed.name.toLowerCase());
    }

    if (action === "search" && pokemonName) {
      return await resolveAndRetrieve(pokemonName.toLowerCase().trim());
    }

    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  } catch (err: any) {
    console.error("API Route Error:", err);
    return NextResponse.json(
      { error: err.message || "An error occurred while processing the request." },
      { status: 500 }
    );
  }
}

async function resolveAndRetrieve(name: string) {
  const cleanName = name.toLowerCase().trim();

  // A. Check Supabase DB via Prisma
  try {
    const dbRecord = await prisma.pokemon.findFirst({
      where: { name: { equals: cleanName, mode: "insensitive" } },
    });

    if (dbRecord) {
      return NextResponse.json(dbRecord);
    }
  } catch (e) {
    console.warn("Database lookup failed, proceeding to fetch/generate:", e);
  }

  // B. Try PokéAPI First (GitHub Official Artwork Preferred)
  try {
    const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${cleanName}`);
    if (pokeRes.ok) {
      const p = await pokeRes.json();

      const githubOfficialArtwork =
        p.sprites.other?.["official-artwork"]?.front_default ||
        p.sprites.front_default ||
        GITHUB_POKEBALL_ICON;

      let region = "Kanto";
      let funFact = `This Pokémon exhibits unique characteristics when encountered in the wild.`;

      try {
        const speciesRes = await fetch(p.species.url);
        if (speciesRes.ok) {
          const speciesData = await speciesRes.json();
          region = speciesData.generation?.name?.replace("generation-", "Generation ") || "a mysterious region";
          const englishFlavor = speciesData.flavor_text_entries?.find((f: any) => f.language.name === "en");
          if (englishFlavor) {
            funFact = englishFlavor.flavor_text.replace(/[\n\f]/g, " ");
          }
        }
      } catch (e) {
        console.warn("Species lookup skipped");
      }

      const typesList = p.types.map((t: any) => t.type.name).join(" and ");
      const animatedSpeech = `BZZZT! Pokédex entry for ${p.name}! A ${typesList} type Pokémon, originally discovered in ${region}. Fun Fact! ${funFact}`;

      const saved = await prisma.pokemon.create({
        data: {
          pokeapiId: p.id,
          name: p.name,
          height: p.height,
          weight: p.weight,
          abilities: p.abilities.map((a: any) => a.ability.name),
          types: p.types.map((t: any) => t.type.name),
          imageUrl: githubOfficialArtwork,
          habitat: `First discovered in ${region}.`,
          lore: funFact,
          speechText: animatedSpeech,
        },
      });
      return NextResponse.json(saved);
    }
  } catch (err) {
    console.warn("PokéAPI miss or DB save failure, switching to Gemini fallback...");
  }

  // C. Gemini Fallback
  const fallbackResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        text: `Generate an energetic Pokédex entry for "${cleanName}". Include region, elemental types, a fun lore fact, and a speechText field formatted like an animated Pokédex readout starting with "BZZZT!".`,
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
          habitat: { type: Type.STRING },
          lore: { type: Type.STRING },
          speechText: { type: Type.STRING },
        },
        required: ["name", "height", "weight", "abilities", "types", "habitat", "lore", "speechText"],
      },
    },
  });

  const generated = JSON.parse(fallbackResponse.text!);
  const geminiFallbackImage = `https://img.pokemondb.net/artwork/large/${cleanName}.jpg`;

  const newDbEntry = await prisma.pokemon.create({
    data: {
      name: cleanName,
      height: generated.height || 10,
      weight: generated.weight || 100,
      abilities: generated.abilities || ["Unknown"],
      types: generated.types || ["Unknown"],
      imageUrl: geminiFallbackImage,
      habitat: generated.habitat,
      lore: generated.lore,
      speechText: generated.speechText,
    },
  });

  return NextResponse.json(newDbEntry);
}