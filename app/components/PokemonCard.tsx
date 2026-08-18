"use client";

import React from "react";
import Image from "next/image";

interface PokemonData {
  id: number;
  name: string;
  height: number;
  weight: number;
  abilities: string[];
  types: string[];
  imageUrl: string;
  habitat?: string;
  lore?: string;
  speechText?: string;
}

export default function PokemonCard({ pokemon }: { pokemon: PokemonData }) {
  const speakEntry = () => {
    if ("speechSynthesis" in window && pokemon.speechText) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(pokemon.speechText);
      utterance.pitch = 0.9;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-200 text-gray-800 max-w-sm w-full">
      <h2 className="text-3xl font-extrabold text-center capitalize mb-2">
        {pokemon.name}
      </h2>

      <div className="mx-auto mb-4 w-40 h-40 relative flex items-center justify-center bg-slate-50 rounded-full border">
        <Image
          src={pokemon.imageUrl}
          alt={pokemon.name}
          width={140}
          height={140}
          className="object-contain"
          priority
        />
      </div>

      <div className="flex justify-center gap-2 mb-4">
        {pokemon.types.map((t) => (
          <span
            key={t}
            className="px-3 py-1 bg-red-500 text-white rounded-full text-xs font-bold uppercase">
            {t}
          </span>
        ))}
      </div>

      <div className="space-y-2 text-sm text-gray-700 mb-4">
        <p>
          <strong>Height:</strong> {pokemon.height / 10} m
        </p>
        <p>
          <strong>Weight:</strong> {pokemon.weight / 10} kg
        </p>
        <p>
          <strong>Abilities:</strong> {pokemon.abilities.join(", ")}
        </p>
        {pokemon.habitat && (
          <p>
            <strong>Habitats & Behavior:</strong> {pokemon.habitat}
          </p>
        )}
        {pokemon.lore && (
          <p className="italic bg-gray-50 p-2 rounded border">{pokemon.lore}</p>
        )}
      </div>

      <button
        onClick={speakEntry}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow transition flex items-center justify-center gap-2">
        🔊 Read Entry
      </button>
    </div>
  );
}
