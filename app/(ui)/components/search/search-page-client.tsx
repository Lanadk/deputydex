"use client";

import { FormEvent, useEffect, useState } from "react";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { useDebouncedValue } from "@/app/(ui)/_shared/hook/use-debounced-value";
import { useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { SearchPending, SearchResults } from "@/app/(ui)/components/search/search-results";

/** Temps sans frappe avant de lancer la recherche. */
const TYPING_DELAY_MS = 400;

export default function SearchPageClient() {
    // La requête et la page sont dans l'adresse : lien partageable, retour du navigateur.
    const [read, write] = useUrlFiltres();
    const query = read("q");
    const page = Number(read("page")) || 1;

    const [input, setInput] = useState(query);
    const [typed, flush] = useDebouncedValue(input.trim(), TYPING_DELAY_MS);

    useEffect(() => {
        // Ne rien écrire si la requête n'a pas changé : cela ramènerait à la page 1.
        if (typed !== (new URLSearchParams(window.location.search).get("q") ?? "")) write({ q: typed });
    }, [typed, write]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        flush();
    };

    return (
        <div className="search-page">
            <h1 className="sr-only">Recherche</h1>
            <form role="search" onSubmit={submit}>
                <InputLib
                    type="search"
                    value={input}
                    onChange={setInput}
                    ariaLabel="Rechercher sur Députédex"
                    placeholder="Rechercher une question, un sujet, un député…"
                />
            </form>
            {input.trim() !== query ? (
                <SearchPending />
            ) : (
                query && <SearchResults key={`${page}|${query}`} query={query} page={page} onPageChange={(next) => write({ page: String(next) })} />
            )}
        </div>
    );
}
