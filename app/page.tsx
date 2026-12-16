"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Pokemon = {
  id: number;
  name: string;
};

function isPokemonResult(value: unknown): value is { name: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string"
  );
}

export default function Home() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPokemons() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=100",
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`La requête a échoué (${response.status}).`);
        }

        const payload: unknown = await response.json();
        if (
          typeof payload !== "object" ||
          payload === null ||
          !("results" in payload) ||
          !Array.isArray(payload.results) ||
          !payload.results.every(isPokemonResult)
        ) {
          throw new Error("La réponse de PokéAPI est invalide.");
        }

        setPokemons(
          payload.results.map((pokemon, index) => ({
            id: index + 1,
            name: pokemon.name,
          })),
        );
      } catch (caughtError) {
        if (controller.signal.aborted) return;
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Une erreur inattendue est survenue.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadPokemons();
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">Le Pokédex</p>
        <h1>Pokémon de 1 à 100</h1>
        <p className="subtitle">Retrouvez les 100 premiers Pokémon.</p>
      </header>

      {loading ? (
        <p className="loader" role="status">
          Chargement des Pokémon…
        </p>
      ) : error ? (
        <div className="error-state" role="alert">
          <p>Impossible de charger le Pokédex. {error}</p>
          <button
            className="retry-button"
            onClick={() => setAttempt((current) => current + 1)}
            type="button"
          >
            Réessayer
          </button>
        </div>
      ) : (
        <section className="grid" aria-label="Les 100 premiers Pokémon">
          {pokemons.map((pokemon) => (
            <article className="card" key={pokemon.name}>
              <span className="id">P{String(pokemon.id).padStart(3, "0")}</span>
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                alt={pokemon.name}
                width={90}
                height={90}
                loading="lazy"
                unoptimized
              />
              <h2>{pokemon.name}</h2>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
