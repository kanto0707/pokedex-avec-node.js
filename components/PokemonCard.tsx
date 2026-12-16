import Image from "next/image";

export type PokemonSummary = {
  id: number;
  name: string;
  url: string;
};

type PokemonCardProps = {
  pokemon: PokemonSummary;
  onSelect: (pokemon: PokemonSummary) => void;
};

export default function PokemonCard({
  pokemon,
  onSelect,
}: PokemonCardProps) {
  return (
    <button
      className="card"
      type="button"
      onClick={() => onSelect(pokemon)}
      aria-label={`Voir les détails de ${pokemon.name}`}
    >
      <span className="id">P{String(pokemon.id).padStart(3, "0")}</span>
      <Image
        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
        alt=""
        width={90}
        height={90}
        loading="lazy"
        unoptimized
      />
      <span className="card-name">{pokemon.name}</span>
    </button>
  );
}
