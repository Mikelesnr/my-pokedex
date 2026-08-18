"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";

interface PokemonData {
  id: number;
  name: string;
  height: number;
  weight: number;
  abilities: string[];
  types: string[];
  imageUrl: string;
  habitat?: string | null;
  lore?: string | null;
  speechText?: string | null;
}

export default function PokemonCard({ pokemon }: { pokemon: PokemonData }) {
  const hasSpokenRef = useRef(false);

  const speakEntry = () => {
    if ("speechSynthesis" in window && pokemon.speechText) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(pokemon.speechText);

      // Select an English voice if available
      const voices = window.speechSynthesis.getVoices();
      const synthVoice =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Google") || v.name.includes("Natural")),
        ) || voices[0];

      if (synthVoice) utterance.voice = synthVoice;

      // Higher pitch and slightly faster rate for classic Pokédex audio effect
      utterance.pitch = 1.35;
      utterance.rate = 1.05;

      window.speechSynthesis.speak(utterance);
    }
  };

  // Auto-play TTS readout when a new Pokémon card loads
  useEffect(() => {
    speakEntry();
    hasSpokenRef.current = true;

    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [pokemon.name]);

  return (
    <div className="w-full max-w-sm mx-auto bg-red-600 rounded-3xl p-5 shadow-2xl border-4 border-red-800 text-white relative">
      {/* Top Camera Lens & Indicator Lights */}
      <div className="flex items-center justify-between mb-4 border-b-2 border-red-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-cyan-400 border-4 border-white shadow-lg animate-pulse" />
          <div className="w-3 h-3 rounded-full bg-red-400 border border-red-800" />
          <div className="w-3 h-3 rounded-full bg-yellow-400 border border-yellow-800" />
          <div className="w-3 h-3 rounded-full bg-green-400 border border-green-800" />
        </div>
        <span className="text-xs font-mono tracking-widest text-red-200">
          MODEL-P2.5
        </span>
      </div>

      {/* Main Viewport Screen */}
      <div className="bg-slate-200 rounded-2xl p-4 border-4 border-slate-400 shadow-inner text-slate-900">
        <div className="bg-slate-900 rounded-xl p-4 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-2 left-2 text-[10px] font-mono text-emerald-400">
            INDEX: #{pokemon.id}
          </div>

          {/* Official Artwork Container */}
          <div className="relative w-40 h-40 my-2 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
            <Image
              src={pokemon.imageUrl}
              alt={pokemon.name}
              width={160}
              height={160}
              className="object-contain hover:scale-105 transition-transform duration-300"
              priority
            />
          </div>

          {/* Types Badges */}
          <div className="flex gap-2 mt-1">
            {pokemon.types.map((type) => (
              <span
                key={type}
                className="px-3 py-0.5 bg-yellow-400 text-slate-900 rounded-full text-xs font-black uppercase tracking-wider shadow">
                {type}
              </span>
            ))}
          </div>
        </div>

        {/* Info Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700 bg-white p-3 rounded-xl border border-slate-300">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">
              Height
            </span>
            {pokemon.height / 10} m
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">
              Weight
            </span>
            {pokemon.weight / 10} kg
          </div>
          <div className="col-span-2">
            <span className="text-slate-400 block text-[10px] uppercase">
              Abilities
            </span>
            {pokemon.abilities.join(", ")}
          </div>
        </div>

        {/* Lore / Habitat Banner */}
        {pokemon.lore && (
          <div className="mt-2 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-emerald-900 text-xs italic">
            "{pokemon.lore}"
          </div>
        )}
      </div>

      {/* Controls & Speaker Button */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          onClick={speakEntry}
          className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 active:scale-95 text-white font-black text-sm rounded-2xl shadow-lg border-b-4 border-blue-700 transition flex items-center justify-center gap-2">
          <span>🔊</span> REPLAY AUDIO
        </button>

        {/* Decorative D-Pad Accent */}
        <div className="relative w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border-2 border-slate-900">
          <div className="w-8 h-2 bg-slate-600 absolute" />
          <div className="w-2 h-8 bg-slate-600 absolute" />
        </div>
      </div>
    </div>
  );
}
