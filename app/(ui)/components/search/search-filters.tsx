"use client";

import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SelectLib, SelectOption } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { useLegislaturesList } from "@/app/(ui)/components/statistics/entity-resolvers/hook/use-legislatures-list";
import { TYPE_QUESTION_LABELS, TYPES_QUESTION } from "@/app/domains/questions/question-type";
import type { SearchPeriod, SearchSort } from "@/app/domains/search/filters/search.filters";

/** Les filtres gardés dans l'adresse ; la première valeur d'une liste est celle par défaut (absente de l'adresse). */
export const SEARCH_FILTER_KEYS = ["sort", "period", "type", "legislature", "answered"] as const;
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

export function SearchFilters({ values, onChange }: Props) {
    const legislatures = useLegislaturesList();

    const filters: { key: SearchFilterKey; label: string; options: SelectOption[] }[] = [
        { key: "sort", label: "Trier", options: toOptions(SORT_LABELS) },
        { key: "period", label: "Période", options: toOptions(PERIOD_LABELS) },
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

    return (
        <div className="search-filters">
            {filters.map(({ key, label, options }) => {
                const byDefault = options[0]?.value ?? "";
                return (
                    <SelectLib
                        key={key}
                        ariaLabel={label}
                        placeholder=""
                        className={values[key] ? "search-filters__active" : undefined}
                        options={options}
                        value={values[key] || byDefault}
                        onChange={(value) => onChange({ [key]: value === byDefault ? "" : value })}
                    />
                );
            })}
            {SEARCH_FILTER_KEYS.some((key) => values[key]) && (
                <ButtonLib
                    text="Réinitialiser"
                    size="small"
                    variant="tertiary"
                    type="button"
                    onClick={() => onChange(Object.fromEntries(SEARCH_FILTER_KEYS.map((key) => [key, ""])))}
                />
            )}
        </div>
    );
}
