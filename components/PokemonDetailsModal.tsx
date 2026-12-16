"use client";

import Image from "next/image";
import { useEffect } from "react";

export type PokemonDetails = {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
      };
    };
  };
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  moves: { move: { name: string } }[];
};

type PokemonDetailsModalProps = {
  pokemon: PokemonDetails | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
};

export default function PokemonDetailsModal({
  pokemon,
  loading,
  error,
  onClose,
}: PokemonDetailsModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const image =
    pokemon?.sprites.other?.["official-artwork"]?.front_default ||
    pokemon?.sprites.front_default;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="pokemon-details-card"
        role="dialog"
        aria-modal="true"
        aria-label="Détails du Pokémon"
        aria-labelledby={pokemon ? "details-name" : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="close-button"
          type="button"
          onClick={onClose}
          aria-label="Fermer les détails"
        >
          ×
        </button>

        {loading ? (
          <p className="details-state" role="status">
            Chargement des détails…
          </p>
        ) : error ? (
          <p className="details-state" role="alert">
            Impossible de charger les détails. {error}
          </p>
        ) : pokemon ? (
          <>
            <header className="details-header">
              <span className="details-id">
                P{String(pokemon.id).padStart(3, "0")}
              </span>
              {image && (
                <Image
                  src={image}
                  alt={pokemon.name}
                  className="details-image"
                  width={180}
                  height={180}
                  unoptimized
                />
              )}
              <h2 className="details-name" id="details-name">
                {pokemon.name}
              </h2>
              <div className="types-container">
                {pokemon.types.map(({ type }) => (
                  <span className={`type-badge ${type.name}`} key={type.name}>
                    {type.name}
                  </span>
                ))}
              </div>
            </header>

            <div className="details-body">
              <section className="stats-section">
                <h3>Statistiques</h3>
                {pokemon.stats.map(({ stat, base_stat }) => (
                  <div className="stat-row" key={stat.name}>
                    <span className="stat-name">{stat.name.replace("-", " ")}</span>
                    <span className="stat-value">{base_stat}</span>
                    <div className="stat-bar-bg">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${Math.min((base_stat / 255) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </section>

              <section className="abilities-section">
                <h3>Capacités</h3>
                <div className="abilities-container">
                  {pokemon.moves.slice(0, 6).map(({ move }) => (
                    <span className="ability-badge" key={move.name}>
                      {move.name.replace("-", " ")}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
