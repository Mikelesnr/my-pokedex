import React from "react";
import PokemonList from "./components/PokemonList";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-gray-100 p-4">
      <header className="text-center my-6">
        <h1 className="text-4xl font-extrabold text-red-600 tracking-wider">
          POKÉDEX VISION
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          AI-Powered Visual Entity Resolution & Database Cache
        </p>
      </header>

      <main className="w-full max-w-md">
        <PokemonList />
      </main>

      <footer className="mt-12 text-center text-xs text-gray-500 max-w-lg leading-relaxed border-t pt-4">
        <p className="font-semibold mb-1">
          Developer Portfolio Proof-of-Concept
        </p>
        <p className="mb-2">
          Demonstrating multimodal visual processing, automated fallback
          resolution, and persistent client caching.
        </p>
        <p className="italic">
          <strong>Disclaimer:</strong> This application is strictly
          non-commercial. Pokémon and Pokémon character names are trademarks of
          Nintendo, Creatures Inc., and GAME FREAK inc.
        </p>
      </footer>
    </div>
  );
}
