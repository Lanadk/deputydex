import type {
    FilterBarQuery,
    FilterField,
    SortOption,
} from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import { applyFilterBarQueryClient } from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib.client-query";

/** Personnes fictives des démos de la lib : aucune donnée réelle, aucun appel réseau. */
export type DemoPerson = {
    id: string;
    prenom: string;
    nom: string;
    civilite: "M." | "Mme";
    ville: string;
    profession: string;
    date_naissance: string;
    score: number;
};

const PRENOMS = [
    ["Alice", "Mme"], ["Mehdi", "M."], ["Claire", "Mme"], ["Sofiane", "M."],
    ["Lina", "Mme"], ["Thomas", "M."], ["Nina", "Mme"], ["Hugo", "M."],
] as const;
const NOMS = ["Durand", "Martin", "Bernard", "Petit", "Robert", "Richard", "Moreau", "Fournier"];
const VILLES = ["Lyon", "Nantes", "Lille", "Rennes", "Brest", "Nice"];
export const DEMO_PROFESSIONS = ["Avocat", "Médecin", "Ingénieur", "Professeur", "Journaliste", "Comptable"];

const pad2 = (n: number) => String(n).padStart(2, "0");

export function makeDemoPeople(count: number): DemoPerson[] {
    return Array.from({ length: count }, (_, i) => {
        const [prenom, civilite] = PRENOMS[i % PRENOMS.length] ?? ["", "M."];
        return {
            id: String(1000 + i),
            prenom,
            nom: NOMS[(i * 3) % NOMS.length] ?? "",
            civilite,
            ville: VILLES[(i * 5) % VILLES.length] ?? "",
            profession: DEMO_PROFESSIONS[(i * 7) % DEMO_PROFESSIONS.length] ?? "",
            date_naissance: `${1970 + (i % 30)}-${pad2(1 + (i % 12))}-${pad2(1 + (i % 28))}`,
            score: (i * 37) % 100,
        };
    });
}

export const DEMO_PEOPLE_FILTER_FIELDS: FilterField[] = [
    { field: "nom", label: "Nom", type: "string" },
    { field: "prenom", label: "Prénom", type: "string" },
    { field: "civilite", label: "Civilité", type: "enum", enumValues: ["M.", "Mme"] },
    { field: "ville", label: "Ville", type: "string" },
    {
        field: "profession",
        label: "Profession",
        type: "select",
        selectOptions: DEMO_PROFESSIONS.map((p) => ({ value: p, label: p })),
    },
    { field: "date_naissance", label: "Date de naissance", type: "date" },
    { field: "score", label: "Score", type: "number" },
];

export const DEMO_PEOPLE_SORT_OPTIONS: SortOption[] = [
    { id: "nom-asc", label: "Nom A → Z", field: "nom", direction: "asc" },
    { id: "nom-desc", label: "Nom Z → A", field: "nom", direction: "desc" },
    { id: "prenom-asc", label: "Prénom A → Z", field: "prenom", direction: "asc" },
    { id: "prenom-desc", label: "Prénom Z → A", field: "prenom", direction: "desc" },
    { id: "naissance-asc", label: "Naissance ↑", field: "date_naissance", direction: "asc" },
    { id: "naissance-desc", label: "Naissance ↓", field: "date_naissance", direction: "desc" },
];

export type DemoPage<T> = { items: T[]; pageCount: number; total: number };

const ALL_DEMO_PEOPLE = makeDemoPeople(240);

/**
 * Simule une recherche paginée côté serveur (latence comprise) sur les personnes
 * fictives, pour montrer FilterBarLib branché sur une API.
 */
export async function searchDemoPeople(
    query: FilterBarQuery,
    page: number,
    pageSize: number,
    latencyMs = 250,
): Promise<DemoPage<DemoPerson>> {
    await new Promise((resolve) => setTimeout(resolve, latencyMs));
    const filtered = applyFilterBarQueryClient(ALL_DEMO_PEOPLE, query);
    const start = (page - 1) * pageSize;
    return {
        items: filtered.slice(start, start + pageSize),
        pageCount: Math.max(1, Math.ceil(filtered.length / pageSize)),
        total: filtered.length,
    };
}
