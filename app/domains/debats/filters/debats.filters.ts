import { normalizeForSearch } from "@/app/_shared/utils/string";

export const DEBATS_PAGE_SIZE = 20;

export type DebatsFilters = {
    legislature: number;
    /** Déjà normalisée : minuscules, sans accents (voir `normalizeForSearch`). */
    recherche: string | null;
    page: number;
};

export function parseDebatsFilters(legislature: number, raw: { q?: string | null; page?: string | null }): DebatsFilters {
    const page = Number(raw.page);
    return {
        legislature,
        recherche: normalizeForSearch(raw.q ?? "") || null,
        page: Number.isInteger(page) && page >= 1 ? page : 1,
    };
}
