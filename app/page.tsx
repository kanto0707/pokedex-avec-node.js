"use client";

import { useEffect, useRef, useState } from "react";
import PokemonCard, { type PokemonSummary } from "@/components/PokemonCard";
import PokemonDetailsModal, {
  type PokemonDetails,
} from "@/components/PokemonDetailsModal";

function isPokemonResult(value: unknown): value is { name: string; url: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string" &&
    "url" in value &&
    typeof value.url === "string"
  );
}

export default function Home() {
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedPokemon, setSelectedPokemon] =
    useState<PokemonDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const detailsRequest = useRef<AbortController | null>(null);
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredPokemons = pokemons.filter((pokemon) => {
    if (!normalizedSearch) return true;

    return (
      pokemon.name.toLowerCase().includes(normalizedSearch) ||
      (/^\d+$/.test(normalizedSearch) &&
        pokemon.id === Number(normalizedSearch))
    );
  });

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
            url: pokemon.url,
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

  useEffect(
    () => () => {
      detailsRequest.current?.abort();
    },
    [],
  );

  async function showPokemonDetails(pokemon: PokemonSummary) {
    detailsRequest.current?.abort();
    const controller = new AbortController();
    detailsRequest.current = controller;
    setSelectedPokemon(null);
    setDetailsError(null);
    setLoadingDetails(true);

    try {
      const response = await fetch(pokemon.url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`La requête a échoué (${response.status}).`);
      }

      const details: PokemonDetails = await response.json();
      setSelectedPokemon(details);
    } catch (caughtError) {
      if (controller.signal.aborted) return;
      setDetailsError(
        caughtError instanceof Error
          ? caughtError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoadingDetails(false);
        detailsRequest.current = null;
      }
    }
  }

  function closeDetails() {
    detailsRequest.current?.abort();
    detailsRequest.current = null;
    setSelectedPokemon(null);
    setLoadingDetails(false);
    setDetailsError(null);
  }

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">Le Pokédex</p>
        <h1>Pokémon de 1 à 100</h1>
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
        <>
          <div className="search-container">
            <input
              id="pokemon-search"
              className="search-input"
              type="search"
              placeholder="Rechercher un Pokémon par nom ou par ID…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          {filteredPokemons.length > 0 ? (
            <section className="grid" aria-label="Résultats du Pokédex">
              {filteredPokemons.map((pokemon) => (
                <PokemonCard
                  key={pokemon.name}
                  pokemon={pokemon}
                  onSelect={showPokemonDetails}
                />
              ))}
            </section>
          ) : (
            <p className="empty-state" role="status">
              Aucun Pokémon trouvé pour « {searchQuery.trim()} ».
            </p>
          )}
        </>
      )}

      {(loadingDetails || selectedPokemon || detailsError) && (
        <PokemonDetailsModal
          pokemon={selectedPokemon}
          loading={loadingDetails}
          error={detailsError}
          onClose={closeDetails}
        />
      )}
    </main>
  );
}
