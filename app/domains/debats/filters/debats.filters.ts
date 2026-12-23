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
    /** AAAA-MM */
    mois: string | null;
    /** Code d'un groupe dont un député a pris la parole. */
    groupe: string | null;
    /** Uid d'un député qui a pris la parole. */
    depute: string | null;
    page: number;
};

export function parseDebatsFilters(
    legislature: number,
    raw: { q?: string | null; genre?: string | null; mois?: string | null; groupe?: string | null; depute?: string | null; page?: string | null }
): DebatsFilters {
    const page = Number(raw.page);
    return {
        legislature,
        recherche: normalizeForSearch(raw.q ?? "") || null,
        genre: GENRES_DEBAT.find((g) => g === raw.genre) ?? null,
        mois: /^\d{4}-(0[1-9]|1[0-2])$/.test(raw.mois ?? "") ? raw.mois! : null,
        groupe: /^[\p{L}\d_-]{1,30}$/u.test(raw.groupe ?? "") ? raw.groupe! : null,
        depute: /^PA\d+$/.test(raw.depute ?? "") ? raw.depute! : null,
        page: Number.isInteger(page) && page >= 1 ? page : 1,
    };
}
