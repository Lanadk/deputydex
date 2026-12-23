import { normalizeForSearch } from "@/app/_shared/utils/string";
import { TYPES_QUESTION, TypeQuestion } from "@/app/domains/questions/question-type";

export const QUESTIONS_PAGE_SIZE = 12;

export const ETATS_REPONSE = ["avec", "sans"] as const;
export type EtatReponse = (typeof ETATS_REPONSE)[number];

export type QuestionsListeFilters = {
    legislature: number;
    /** Déjà normalisée : minuscules, sans accents (voir `normalizeForSearch`). */
    recherche: string | null;
    type: TypeQuestion | null;
    /** Rubrique exacte de l'Assemblée. */
    theme: string | null;
    /** Sigle du groupe de l'auteur. */
    groupe: string | null;
    reponse: EtatReponse | null;
    page: number;
};

type RawParams = Partial<Record<"q" | "type" | "theme" | "groupe" | "reponse" | "page", string | null>>;

export function parseQuestionsListeFilters(legislature: number, raw: RawParams): QuestionsListeFilters {
    const page = Number(raw.page);
    return {
        legislature,
        recherche: normalizeForSearch(raw.q ?? "") || null,
        type: TYPES_QUESTION.find((t) => t === raw.type) ?? null,
        theme: raw.theme?.trim() || null,
        groupe: raw.groupe?.trim() || null,
        reponse: ETATS_REPONSE.find((r) => r === raw.reponse) ?? null,
        page: Number.isInteger(page) && page >= 1 ? page : 1,
    };
}
