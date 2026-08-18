export interface PokemonData {
  id: number;
  pokeapiId?: number | null;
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