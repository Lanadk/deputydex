/** Début du titre des points de l'ordre du jour consacrés aux questions. */
export const PREFIXE_SEANCE_DE_QUESTIONS = "Questions";

export function estSeanceDeQuestions(titre: string | null): boolean {
    return (titre ?? "").toLowerCase().startsWith(PREFIXE_SEANCE_DE_QUESTIONS.toLowerCase());
}
