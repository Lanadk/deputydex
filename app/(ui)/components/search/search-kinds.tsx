"use client";

import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { SEARCH_KINDS, SearchKind } from "@/app/domains/search/filters/search.filters";

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
    questions: "Questions",
    amendments: "Amendements",
    speeches: "Débats",
    ballots: "Scrutins",
    dossiers: "Dossiers",
};

/** Les onglets sous le champ, comme « Images » ou « Actualités » sur Google. */
export function SearchKinds({ value, onChange }: { value: string; onChange: (kind: string) => void }) {
    const tabs = [{ id: "", label: "Tout" }, ...SEARCH_KINDS.map((id) => ({ id, label: SEARCH_KIND_LABELS[id] }))];
    return (
        <nav className="search-kinds" aria-label="Type de contenu">
            {tabs.map(({ id, label }) => (
                <BareButtonLib
                    key={id}
                    className={value === id ? "search-kinds__tab search-kinds__tab--active" : "search-kinds__tab"}
                    aria-pressed={value === id}
                    onClick={() => onChange(id)}
                >
                    {label}
                </BareButtonLib>
            ))}
        </nav>
    );
}
