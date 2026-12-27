/*
 * « Qui était le plus absent ? » : un classement de députés sur une mesure, que
 * les textes ne peuvent pas donner.
 */
export type RankingRequest = {
    measure: "presence" | "participation";
    /** `lowest` : les taux les plus faibles d'abord. */
    order: "lowest" | "highest";
};

const DEGREE = "(plus|moins)";
/** « le plus absent », « les députés les moins présents »… */
const PRESENCE = new RegExp(`\\b${DEGREE} (?:souvent )?(absente?s?|presente?s?|assidue?s?)\\b`);
/** « qui vote le moins », « qui a le plus participé »… */
const VOTING = new RegExp(`\\b(?:vote|votent|vote|participe|participent|participation)\\b.*\\b${DEGREE}\\b`);
const VOTING_AFTER = new RegExp(`\\b${DEGREE} (?:vote|votent|participe|participent)\\b`);
/** « classement des absences », « top 10 de la présence ». */
const LISTED = /\b(?:classement|top(?: \d+)?|palmares)\b.*\b(absences?|absenteisme|presence|participation)\b/;

/** Les groupes et l'Assemblée ont leurs graphiques : ici, on classe des personnes. */
const ABOUT_PEOPLE = /\b(qui|deputes?|deputees?|elus?|elues?|classement|top|palmares)\b/;

export function detectRankingUseCase(sentence: string): RankingRequest | null {
    if (!ABOUT_PEOPLE.test(sentence) || /\bgroupes? (?:le|la|les) (?:plus|moins)\b/.test(sentence)) return null;

    const [, degree, word = ""] = PRESENCE.exec(sentence) ?? [];
    if (degree) {
        const more = degree === "plus";
        const absence = word.startsWith("absent");
        return { measure: "presence", order: more === absence ? "lowest" : "highest" };
    }
    const voting = (VOTING_AFTER.exec(sentence) ?? VOTING.exec(sentence))?.[1];
    if (voting) return { measure: "participation", order: voting === "moins" ? "lowest" : "highest" };

    const listed = LISTED.exec(sentence)?.[1];
    if (!listed) return null;
    return {
        measure: listed === "participation" ? "participation" : "presence",
        order: listed.startsWith("abs") ? "lowest" : "highest",
    };
}
