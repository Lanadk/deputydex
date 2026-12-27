"use client";

import { FileText, FolderOpen, LayoutGrid, MessageCircleQuestion, Mic, Vote, type LucideIcon } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { SEARCH_KINDS, SearchKind } from "@/app/domains/search/filters/search.filters";
import { formatNombreFr } from "@/app/_shared/utils/number";

export const SEARCH_KIND_LABELS: Record<SearchKind, string> = {
    questions: "Questions",
    amendments: "Amendements",
    speeches: "Débats",
    ballots: "Scrutins",
    dossiers: "Dossiers",
};

export const SEARCH_KIND_ICONS: Record<SearchKind, LucideIcon> = {
    questions: MessageCircleQuestion,
    amendments: FileText,
    speeches: Mic,
    ballots: Vote,
    dossiers: FolderOpen,
};

type Props = {
    value: string;
    onChange: (kind: string) => void;
    /** Nombre de résultats par contenu, une fois la réponse reçue. */
    counts?: { kind: SearchKind; total: number }[];
};

/** Les onglets sous le champ : un contenu à la fois, ou tous. */
export function SearchKinds({ value, onChange, counts }: Props) {
    const tabs = [
        { id: "", label: "Tout", Icon: LayoutGrid, total: undefined },
        ...SEARCH_KINDS.map((id) => ({
            id,
            label: SEARCH_KIND_LABELS[id],
            Icon: SEARCH_KIND_ICONS[id],
            total: counts?.find(({ kind }) => kind === id)?.total,
        })),
    ];
    return (
        <nav className="search-kinds" aria-label="Type de contenu">
            {tabs.map(({ id, label, Icon, total }) => (
                <BareButtonLib
                    key={id}
                    className={value === id ? "search-kinds__tab search-kinds__tab--active" : "search-kinds__tab"}
                    aria-pressed={value === id}
                    onClick={() => onChange(id)}
                >
                    <Icon size={16} aria-hidden="true" />
                    {label}
                    {total !== undefined && (
                        <span className="search-kinds__count">{formatNombreFr(total, { max: 0 })}</span>
                    )}
                </BareButtonLib>
            ))}
        </nav>
    );
}
