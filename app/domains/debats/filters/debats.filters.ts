import { normalizeForSearch } from "@/app/_shared/utils/string";

export const DEBATS_PAGE_SIZE = 12;

/** "textes" : textes et sujets débattus ; "questions" : séances de questions. */
export const GENRES_DEBAT = ["textes", "questions"] as const;
export type GenreDebat = (typeof GENRES_DEBAT)[number];

export type DebatsFilters = {
    legislature: number;
    /** Déjà normalisée : minuscules, sans accents (voir `normalizeForSearch`). */
    recherche: string | null;
    genre: GenreDebat | null;
    page: number;
};

export function parseDebatsFilters(
    legislature: number,
    raw: { q?: string | null; genre?: string | null; page?: string | null }
): DebatsFilters {
    const page = Number(raw.page);
    return {
        legislature,
        recherche: normalizeForSearch(raw.q ?? "") || null,
        genre: GENRES_DEBAT.find((g) => g === raw.genre) ?? null,
        page: Number.isInteger(page) && page >= 1 ? page : 1,
    };
}
