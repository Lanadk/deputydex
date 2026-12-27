/*
 * « Le député le plus… » : pour chaque sujet, le bloc des chiffres clés qui
 * classe les députés. La présence et la participation n'y sont pas : leur
 * classement est calculé par année (`detect-ranking.use-case.ts`).
 */
import type { GroupRanking } from "@/app/domains/search/references/query-group-rankings";

const ranking = (theme: string, section: string, ...words: string[]): GroupRanking => ({
    pattern: new RegExp(`\\b(?:${words.join("|")})\\b`),
    chart: { theme, section },
});

export const DEPUTY_RANKINGS: GroupRanking[] = [
    ranking("amendements", "amendements-deputes", "(?:sous )?amendements?"),
    ranking("questions-gouvernement", "questions-classement", "questions?"),
    ranking(
        "prises-de-parole",
        "paroles-orateurs",
        "parle(?:nt)?",
        "parole",
        "intervien(?:t|nent)",
        "interventions?",
        "bavards?",
        "orateurs?",
    ),
    ranking(
        "remuneration-deputes",
        "remuneration-classement",
        "gagne(?:nt)?",
        "touche(?:nt)?",
        "payee?s?",
        "salaires?",
        "remunerations?",
        "indemnites?",
        "riches?",
    ),
    ranking(
        "age-des-deputes",
        "age-des-deputes-individuel",
        "jeunes?",
        "vieux",
        "vieille",
        "agee?s?",
        "ages?",
        "doyen(?:ne)?",
        "benjamine?",
    ),
];

/** La phrase demande quel député est en tête. */
export const DEPUTY_COMPARISON = {
    subject: /\b(qui|deputes?|deputees?|elus?|elues?|doyen(?:ne)?|benjamine?)\b/,
    superlative: /\b(plus|moins|mieux|classement|palmares|top|doyen(?:ne)?|benjamine?)\b/,
};
