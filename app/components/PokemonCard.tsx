import React from "react";
import Image from "next/image";

interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  abilities: string[];
  sprites: Record<string, string | null>;
  types: Array<{ type: { name: string; url?: string } }>;
  forms: string[];
  imageUrl: string;
}

interface Props {
  pokemon: Pokemon;
}

const PokemonCard: React.FC<Props> = ({ pokemon }) => {
  return (
    <div className="bg-white shadow-md rounded-lg p-6 mb-4 text-gray-800">
      <h2 className="text-2xl font-bold text-center mb-4">{pokemon.name}</h2>
      <div className="mx-auto mb-4 w-32 h-32 relative">
        <Image
          src={pokemon.imageUrl}
          alt={pokemon.name}
          width={128}
          height={128}
          className="object-contain"
        />
      </div>
      <div className="text-center">
        <p className="text-lg">Height: {pokemon.height}</p>
        <p className="text-lg">Weight: {pokemon.weight}</p>
        <p className="text-lg">Abilities: {pokemon.abilities.join(", ")}</p>
        <p className="text-lg">Types: {pokemon.types.join(", ")}</p>
      </div>
    </div>
  );
};

export default PokemonCard;
