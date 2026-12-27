"use client";

import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { SelectLib, SelectOption } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useLegislaturesList } from "@/app/(ui)/components/statistics/entity-resolvers/hook/use-legislatures-list";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { TYPE_QUESTION_LABELS, TYPES_QUESTION } from "@/app/domains/questions/question-type";
import type { SearchKind, SearchPeriod, SearchSort } from "@/app/domains/search/filters/search.filters";

/** Les filtres gardés dans l'adresse ; la première valeur d'une liste est celle par défaut (absente de l'adresse). */
export const SEARCH_FILTER_KEYS = [
    "sort",
    "period",
    "legislature",
    "group",
    "deputy",
    "with",
    "vote",
    "type",
    "answered",
    "outcome",
    "dossier",
] as const;
export type SearchFilterKey = (typeof SEARCH_FILTER_KEYS)[number];

const COMMON: SearchFilterKey[] = ["sort", "period", "legislature"];

/** Les filtres qui ont un sens sur chaque onglet ; `""` : « Tout ». */
const FILTERS_BY_KIND: Record<SearchKind | "", SearchFilterKey[]> = {
    "": [...COMMON, "dossier"],
    questions: [...COMMON, "group", "deputy", "type", "answered"],
    amendments: [...COMMON, "group", "deputy", "with", "outcome", "dossier"],
    speeches: [...COMMON, "group", "deputy", "with"],
    ballots: [...COMMON, "deputy", "with", "vote", "outcome", "dossier"],
    dossiers: [...COMMON, "deputy", "with"],
};

/**
 * Ce qu'écrit un changement d'onglet : les filtres sans objet là-bas sont retirés,
 * sinon la liste serait vide sans raison visible. « Tout » garde le député et le groupe.
 */
export function changeKind(kind: string): Record<string, string> {
    const kept = FILTERS_BY_KIND[kind as SearchKind | ""] ?? COMMON;
    const dropped = SEARCH_FILTER_KEYS.filter(
        (key) => !kept.includes(key) && !(kind === "" && (key === "group" || key === "deputy")),
    );
    return { kind, ...Object.fromEntries(dropped.map((key) => [key, ""])) };
}

/** Ce que veut dire « avec » un second député, selon le contenu. */
const WITH_DEFAULT: Partial<Record<SearchKind | "", string>> = {
    amendments: "Cosignés avec…",
    ballots: "Comparer avec…",
    speeches: "Dans la même discussion que…",
    dossiers: "Portés avec…",
};

/** Ce que désigne le choix d'un député, selon le contenu. */
const DEPUTY_DEFAULT: Partial<Record<SearchKind | "", string>> = {
    ballots: "Le vote d'un député",
    dossiers: "Tous les auteurs",
};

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
    /** L'onglet affiché. */
    kind: SearchKind | "";
    values: Record<SearchFilterKey, string>;
    /** La phrase nomme un député : il n'est plus à choisir. */
    subject: boolean;
    /** Les députés qui donnent un résultat ; absents : pas encore connus. */
    choices: SearchResultDTO["deputyChoices"] | undefined;
    onChange: (changes: Partial<Record<SearchFilterKey, string>>) => void;
};

function FilterList({ kind, values, subject, choices, onChange }: Props) {
    const legislatures = useLegislaturesList();
    // Sans les listes (moteur indisponible), les autres filtres restent utilisables.
    const { data } = useAsyncData(() => searchGateway.getOptions(), "search-options");
    const groups = data?.groups ?? [];
    const groupCodes = groups.find((group) => group.id === values.group)?.codes;
    const known = (data?.deputies ?? []).filter(
        (deputy) => !groupCodes || deputy.groupCodes.some((code) => groupCodes.includes(code)),
    );
    const deputies = choices
        ? choices.map(({ uid, name, count }) => ({ value: uid, label: `${name} (${formatNombreFr(count, { max: 0 })})` }))
        : known.map((deputy) => ({ value: deputy.uid, label: deputy.name }));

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
                { value: "all", label: DEPUTY_DEFAULT[kind] ?? "Tous les députés" },
                ...deputies,
            ],
        },
        {
            key: "with",
            label: "Avec un autre député",
            options: [{ value: "all", label: WITH_DEFAULT[kind] ?? "Avec…" }, ...deputies],
        },
        {
            key: "vote",
            label: "Votes comparés",
            options: toOptions({ all: "Tous leurs votes", same: "Ont voté pareil", different: "Ont voté différemment" }),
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
        {
            key: "outcome",
            label: "Résultat",
            options: toOptions({ all: "Adoptés ou rejetés", adopted: "Adoptés", rejected: "Rejetés" }),
        },
    ];

    // Un filtre déjà choisi reste visible, pour pouvoir le retirer.
    const shown = filters.filter(({ key }) => {
        // Le sujet de la phrase ne se remplace pas, ni son groupe.
        if (subject && (key === "deputy" || key === "group")) return false;
        if (key === "with" && !(subject && (values.with || choices?.length))) return false;
        if (key === "vote" && !(subject && values.with)) return false;
        return FILTERS_BY_KIND[kind].includes(key) || Boolean(values[key]);
    });
    return shown.map(({ key, label, options }) => {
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

/** Les filtres de l'onglet, sous la barre des onglets. */
export function SearchFilters(props: Props) {
    const { values, onChange } = props;
    const active = SEARCH_FILTER_KEYS.some((key) => values[key]);

    return (
        <div className="search-filters">
            <FilterList {...props} />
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
