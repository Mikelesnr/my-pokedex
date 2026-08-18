"use client";

import React, { useState, useEffect } from "react";
import PokemonCard from "./PokemonCard";
import CameraModal from "./CameraModal";

export default function PokemonList() {
  const [pokemonName, setPokemonName] = useState("");
  const [allNames, setAllNames] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [pokemon, setPokemon] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  useEffect(() => {
    fetch("https://pokeapi.co/api/v2/pokemon?limit=1000")
      .then((res) => res.json())
      .then((data) => setAllNames(data.results.map((r: any) => r.name)))
      .catch(() => {});
  }, []);

  const executeFetch = async (payload: object) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/pokemon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setPokemon(data);
    } catch (err: any) {
      setError(err.message);
      setPokemon(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (pokemonName) executeFetch({ action: "search", pokemonName });
  };

  const handleCameraCapture = (imageBase64: string, mimeType: string) => {
    setShowCamera(false);
    executeFetch({ action: "identify", imageBase64, mimeType });
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      <div className="w-full flex gap-2 mb-2">
        <input
          type="text"
          value={pokemonName}
          onChange={(e) => {
            setPokemonName(e.target.value);
            setSuggestions(
              e.target.value
                ? allNames.filter((n) =>
                    n.includes(e.target.value.toLowerCase()),
                  )
                : [],
            );
          }}
          placeholder="Enter Pokémon Name"
          className="flex-grow p-2 border rounded-lg text-gray-800"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg">
          Search
        </button>
        <button
          onClick={() => setShowCamera(true)}
          className="px-3 py-2 bg-red-600 text-white rounded-lg">
          📷
        </button>
      </div>

      {suggestions.length > 0 && pokemonName && (
        <ul className="w-full bg-white border rounded-lg max-h-36 overflow-y-auto mb-4 z-10 shadow">
          {suggestions.slice(0, 5).map((s) => (
            <li
              key={s}
              onClick={() => {
                setPokemonName(s);
                setSuggestions([]);
              }}
              className="p-2 hover:bg-gray-100 cursor-pointer text-gray-800 capitalize">
              {s}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="text-red-500 mb-4">{error}</p>}
      {loading && (
        <p className="text-gray-500 mb-4 animate-pulse">
          Querying Pokédex Database...
        </p>
      )}
      {pokemon && <PokemonCard pokemon={pokemon} />}

      {showCamera && (
        <CameraModal
          onCapture={handleCameraCapture}
          onClose={() => setShowCamera(false)}
          isLoading={loading}
        />
      )}
    </div>
  );
}
