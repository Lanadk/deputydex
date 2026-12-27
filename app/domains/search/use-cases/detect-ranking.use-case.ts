import type { Destination } from "@/app/domains/search/references/query-topics";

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

/** Un classement que les taux de présence et de participation fausseraient. */
export type Unranked = { answer: string; destinations: Destination[] };

const COMPARES = /\b(plus|moins|meilleure?s?|pires?|classement|top|palmares)\b/;
/** « contre », « pour », « abstention » : le sens du vote, que les taux ignorent. */
const DIRECTION = /\b(vote\w*)\b.*\b(contre|(plus|moins)(?: souvent)? pour)\b|\b(abstient|abstiennent|abstentions?)\b/;
const BALLOT_KINDS = [
    { pattern: /\bsolennels?\b/, theme: "votes_solennels", label: "votes solennels" },
    { pattern: /\bordinaires?\b/, theme: "scrutins_ordinaires", label: "scrutins ordinaires" },
];

export function detectUnrankedUseCase(sentence: string): Unranked | null {
    if (!ABOUT_PEOPLE.test(sentence) || !COMPARES.test(sentence)) return null;
    if (/\bgroupes? (?:le|la|les) (?:plus|moins)\b/.test(sentence)) return null;

    if (DIRECTION.test(sentence)) {
        return {
            answer: "La recherche ne sait pas encore classer les députés selon le sens de leurs votes.",
            destinations: [{ label: "Les scrutins", href: "/scrutins" }],
        };
    }
    const kind = BALLOT_KINDS.find(({ pattern }) => pattern.test(sentence));
    if (!kind) return null;
    const order = /\b(moins|pires?)\b/.test(sentence) ? "&ordre=moins-bons" : "";
    return {
        answer: `Le classement des ${kind.label} est sur la page Classement.`,
        destinations: [{ label: `Classement : ${kind.label}`, href: `/classement?theme=${kind.theme}${order}` }],
    };
}

export function detectRankingUseCase(sentence: string): RankingRequest | null {
    if (detectUnrankedUseCase(sentence)) return null;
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
