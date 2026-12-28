"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { useDebouncedValue } from "@/app/(ui)/_shared/hook/use-debounced-value";
import { useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { ASSISTANT_SHORT_NAME } from "@/app/_shared/assistant/assistant-name";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import type { SearchKind } from "@/app/domains/search/filters/search.filters";
import { changeKind, SEARCH_FILTER_KEYS, SearchFilters } from "@/app/(ui)/components/search/search-filters";
import { SearchKinds } from "@/app/(ui)/components/search/search-kinds";
import { SearchPending, SearchResults } from "@/app/(ui)/components/search/search-results";
import { SearchTitle } from "@/app/(ui)/components/search/search-title";

/** Temps sans frappe avant de lancer la recherche. */
const TYPING_DELAY_MS = 400;

/** Proposées tant que rien n'est saisi. */
const SUGGESTIONS = [
    "Quels députés EPR sur les pesticides ?",
    "Hôpitaux ruraux",
    "Pouvoir d'achat",
    "Transition énergétique",
];

/** `assistant` : propose de poser la question à l'assistante IA. */
export default function SearchPageClient({ assistant = false }: Readonly<{ assistant?: boolean }>) {
    // La requête et la page sont dans l'adresse : lien partageable, retour du navigateur.
    const [read, write] = useUrlFiltres();
    const query = read("q");
    const page = Number(read("page")) || 1;

    const [input, setInput] = useState(query);
    const [typed, flush] = useDebouncedValue(input.trim(), TYPING_DELAY_MS);
    const [seenQuery, setSeenQuery] = useState(query);
    const form = useRef<HTMLFormElement>(null);

    // L'adresse a changé sans venir de la saisie (menu, retour du navigateur) : le champ la suit.
    if (query !== seenQuery) {
        setSeenQuery(query);
        if (query !== typed && query !== input.trim()) setInput(query);
    }

    useEffect(() => {
        // Ne rien écrire si la requête n'a pas changé : cela ramènerait à la page 1.
        // Une nouvelle phrase est de nouveau interprétée.
        // Une autre phrase a un autre sujet : ce qui le précisait tombe.
        const previous = new URLSearchParams(window.location.search).get("q") ?? "";
        if (typed !== previous) write({ q: typed, literal: "", with: "", vote: "" });
    }, [typed, write]);

    useEffect(() => {
        // À la souris et au clavier seulement : au doigt, le clavier virtuel masquerait la page.
        if (window.matchMedia?.("(pointer: fine)").matches) form.current?.querySelector("input")?.focus();
    }, []);

    // Les compteurs des onglets viennent de la dernière réponse à cette phrase.
    const [loaded, setLoaded] = useState<{ query: string; result: SearchResultDTO }>();
    const onLoaded = useCallback((result: SearchResultDTO) => setLoaded({ query, result }), [query]);
    const answered = loaded?.query === query ? loaded.result : undefined;
    const counts = answered?.sections;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        flush();
    };

    const suggest = (suggestion: string) => {
        setInput(suggestion);
        write({ q: suggestion, literal: "" });
    };

    // Un dossier choisi se consulte sans rien saisir.
    const dossier = read("dossier");
    const home = !input.trim() && !query && !dossier;
    const filters = Object.fromEntries(SEARCH_FILTER_KEYS.map((key) => [key, read(key)])) as Record<
        (typeof SEARCH_FILTER_KEYS)[number],
        string
    >;
    const literal = read("literal");
    const kind = read("kind");
    // Un seul contenu répond : ses filtres sont utiles, même sur « Tout ».
    const shownKind = (kind || (counts?.length === 1 ? counts[0]?.kind : "") || "") as SearchKind | "";
    // Les paramètres envoyés à l'API, sans les filtres laissés par défaut.
    const params = Object.fromEntries(
        Object.entries({ q: query, page: String(page), literal, kind, ...filters }).filter(([, value]) => value),
    );
    const search = new URLSearchParams(params).toString();

    return (
        <div className={home ? "search-page search-page--home" : "search-page"}>
            <SearchTitle />
            <form ref={form} role="search" className={assistant ? "search-box search-box--assistant" : "search-box"} onSubmit={submit}>
                <Search className="search-box__icon" size={20} aria-hidden="true" />
                <InputLib
                    type="search"
                    value={input}
                    onChange={setInput}
                    ariaLabel="Rechercher sur Députédex"
                    placeholder="Une question, un sujet, un député…"
                />
                {assistant && (
                    <Link
                        className="search-assistant"
                        prefetch={false}
                        href={input.trim() ? `/assistant?${new URLSearchParams({ q: input.trim() })}` : "/assistant"}
                        aria-label={`Demander à ${ASSISTANT_SHORT_NAME}, l'assistante IA`}
                    >
                        <Sparkles size={16} aria-hidden="true" />
                        <span className="search-assistant__label">Demander à {ASSISTANT_SHORT_NAME}</span>
                    </Link>
                )}
            </form>
            {home && (
                <div className="search-suggestions">
                    {SUGGESTIONS.map((suggestion) => (
                        <BareButtonLib key={suggestion} className="search-link" onClick={() => suggest(suggestion)}>
                            {suggestion}
                        </BareButtonLib>
                    ))}
                </div>
            )}
            {!home && (
                <>
                    <SearchKinds value={kind} onChange={(next) => write(changeKind(next))} counts={counts} />
                    <SearchFilters
                        kind={shownKind}
                        values={filters}
                        subject={Boolean(answered?.interpretation?.deputy)}
                        choices={answered?.deputyChoices}
                        onChange={write}
                    />
                </>
            )}
            {input.trim() !== query ? (
                <SearchPending />
            ) : (
                (query || dossier) && (
                    <SearchResults
                        key={search}
                        params={params}
                        onPageChange={(next) => write({ page: String(next) })}
                        onRefine={write}
                        onLoaded={onLoaded}
                    />
                )
            )}
        </div>
    );
}
