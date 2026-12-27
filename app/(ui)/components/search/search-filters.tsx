"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { SelectLib, SelectOption } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useLegislaturesList } from "@/app/(ui)/components/statistics/entity-resolvers/hook/use-legislatures-list";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";
import { TYPE_QUESTION_LABELS, TYPES_QUESTION } from "@/app/domains/questions/question-type";
import type { SearchPeriod, SearchSort } from "@/app/domains/search/filters/search.filters";

/** Les filtres gardés dans l'adresse ; la première valeur d'une liste est celle par défaut (absente de l'adresse). */
export const SEARCH_FILTER_KEYS = ["sort", "period", "group", "deputy", "type", "legislature", "answered", "dossier"] as const;
export type SearchFilterKey = (typeof SEARCH_FILTER_KEYS)[number];

const SORT_LABELS: Record<SearchSort, string> = {
    relevance: "Les plus pertinentes",
    recent: "Les plus récentes",
    oldest: "Les plus anciennes",
};

const PERIOD_LABELS: Record<SearchPeriod, string> = {
    all: "Toutes les dates",
    month: "Depuis un mois",
    year: "Depuis un an",
    "two-years": "Depuis deux ans",
};

const toOptions = (labels: Record<string, string>): SelectOption[] =>
    Object.entries(labels).map(([value, label]) => ({ value, label }));

type Props = {
    values: Record<SearchFilterKey, string>;
    onChange: (changes: Partial<Record<SearchFilterKey, string>>) => void;
};

function FilterList({ values, onChange }: Props) {
    const legislatures = useLegislaturesList();
    // Sans les listes (moteur indisponible), les autres filtres restent utilisables.
    const { data } = useAsyncData(() => searchGateway.getOptions(), "search-options");
    const groups = data?.groups ?? [];
    const groupCodes = groups.find((group) => group.id === values.group)?.codes;
    const deputies = (data?.deputies ?? []).filter(
        (deputy) => !groupCodes || deputy.groupCodes.some((code) => groupCodes.includes(code)),
    );

    const filters: { key: SearchFilterKey; label: string; options: SelectOption[] }[] = [
        { key: "sort", label: "Trier", options: toOptions(SORT_LABELS) },
        { key: "period", label: "Période", options: toOptions(PERIOD_LABELS) },
        {
            key: "group",
            label: "Groupe politique",
            options: [
                { value: "all", label: "Tous les groupes" },
                ...groups.map((group) => ({ value: group.id, label: group.label })),
            ],
        },
        {
            key: "deputy",
            label: "Député",
            options: [
                { value: "all", label: "Tous les députés" },
                ...deputies.map((deputy) => ({ value: deputy.uid, label: deputy.name })),
            ],
        },
        {
            key: "type",
            label: "Type de question",
            options: [
                { value: "all", label: "Tous les types" },
                ...TYPES_QUESTION.map((type) => ({ value: type, label: TYPE_QUESTION_LABELS[type] })),
            ],
        },
        {
            key: "legislature",
            label: "Législature",
            options: [
                { value: "all", label: "Toutes les législatures" },
                ...legislatures.map(({ number }) => ({ value: String(number), label: `${number}e législature` })),
            ],
        },
        {
            key: "answered",
            label: "Réponse",
            options: toOptions({ all: "Avec ou sans réponse", yes: "Avec réponse", no: "Sans réponse" }),
        },
    ];

    return filters.map(({ key, label, options }) => {
        const byDefault = options[0]?.value ?? "";
        return (
            <SelectLib
                key={key}
                ariaLabel={label}
                placeholder=""
                className={values[key] ? "search-filters__item search-filters__item--active" : "search-filters__item"}
                options={options}
                value={values[key] || byDefault}
                onChange={(value) => onChange({ [key]: value === byDefault ? "" : value })}
            />
        );
    });
}

/** Comme « Outils » sur Google : les filtres sont repliés tant qu'on n'en a pas besoin. */
export function SearchFilters({ values, onChange }: Props) {
    const active = SEARCH_FILTER_KEYS.some((key) => values[key]);
    const [opened, setOpened] = useState(false);
    const shown = opened || active;

    return (
        <div className="search-filters">
            <BareButtonLib className="search-link" aria-expanded={shown} onClick={() => setOpened(!shown)}>
                <SlidersHorizontal size={14} aria-hidden="true" /> Outils
            </BareButtonLib>
            {shown && <FilterList values={values} onChange={onChange} />}
            {active && (
                <BareButtonLib
                    className="search-link"
                    onClick={() => onChange(Object.fromEntries(SEARCH_FILTER_KEYS.map((key) => [key, ""])))}
                >
                    Effacer
                </BareButtonLib>
            )}
        </div>
    );
}
