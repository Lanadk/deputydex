import { normalizeForSearch } from "@/app/_shared/utils/string";
import { TYPES_QUESTION, TypeQuestion } from "@/app/domains/questions/question-type";

export const QUESTIONS_PAGE_SIZE = 20;

export type QuestionsListeFilters = {
    legislature: number;
    /** Déjà normalisée : minuscules, sans accents (voir `normalizeForSearch`). */
    recherche: string | null;
    type: TypeQuestion | null;
    page: number;
};

export function parseQuestionsListeFilters(
    legislature: number,
    raw: { q?: string | null; type?: string | null; page?: string | null }
): QuestionsListeFilters {
    const page = Number(raw.page);
    return {
        legislature,
        recherche: normalizeForSearch(raw.q ?? "") || null,
        type: TYPES_QUESTION.find((t) => t === raw.type) ?? null,
        page: Number.isInteger(page) && page >= 1 ? page : 1,
    };
}
