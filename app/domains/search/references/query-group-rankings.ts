/*
 * « Quel groupe est le plus… » : pour chaque sujet, le bloc des chiffres clés
 * qui classe les groupes. Un test pose des questions réelles pour chacun.
 *
 * L'ordre compte : le premier sujet reconnu l'emporte (« les plus anciens »
 * parle d'ancienneté avant de parler de députés).
 */
export type GroupRanking = {
    pattern: RegExp;
    /** `null` : le site ne compare pas les groupes sur ce sujet, et on le dit. */
    chart: { theme: string; section: string } | null;
    uncovered?: string;
};

const anyOf = (...parts: string[]) => new RegExp(`\\b(?:${parts.join("|")})\\b`);

const ranking = (theme: string, section: string, ...words: string[]): GroupRanking => ({
    pattern: anyOf(...words),
    chart: { theme, section },
});

export const GROUP_RANKINGS: GroupRanking[] = [
    ranking("amendements", "amendements-groupes", "(?:sous )?amendements?"),
    ranking("questions-gouvernement", "questions-groupes", "questions?"),
    ranking(
        "prises-de-parole",
        "paroles-camps",
        "parle(?:nt)?",
        "parole",
        "intervien(?:t|nent)",
        "interventions?",
        "bavards?",
    ),
    ranking(
        "remuneration-deputes",
        "remuneration-groupes",
        "gagne(?:nt)?",
        "touche(?:nt)?",
        "payee?s?",
        "salaires?",
        "remunerations?",
        "indemnites?",
        "retenues?",
    ),
    ranking(
        "feminisation-groupes",
        "feminisation-groupes-classement",
        "femmes?",
        "feminin\\w*",
        "feminise\\w*",
        "parite",
    ),
    ranking("age-des-deputes", "age-des-deputes-groupes", "jeunes?", "vieux", "agee?s?", "ages?"),
    ranking("cumul-mandats", "cumul-mandats-groupes", "anciens?", "anciennete", "experimente\\w*", "mandats?"),
    {
        pattern: anyOf(
            "agriculteurs?",
            "ouvriers?",
            "cadres",
            "employes",
            "avocats",
            "medecins",
            "professions?",
            "metiers?",
        ),
        chart: null,
        uncovered: "la comparaison des professions entre les groupes",
    },
    ranking("proximite-entre-groupes", "proximite-entre-groupes-gouvernement", "gouvernement"),
    ranking(
        "proximite-entre-groupes",
        "proximite-entre-groupes-paires",
        "ensemble",
        "proches?",
        "proximite",
        "allie\\w*",
        "alliances?",
        "d accord",
    ),
    ranking(
        "cohesion-groupes",
        "cohesion-groupes-classement",
        "soudee?s?",
        "cohesion",
        "unis?",
        "disciplinee?s?",
        "divisee?s?",
        "fideles?",
    ),
    ranking(
        "expression-votes",
        "expression-votes-classement",
        "abstient",
        "abstiennent",
        "abstentions?",
        "tranche(?:nt)?",
    ),
    ranking(
        "positions-de-vote",
        "positions-de-vote-classement",
        "(?:vote|votent)(?: (?:le )?(?:plus|moins))?(?: souvent)? (?:pour|contre)",
        "(?:pour|contre) (?:le )?(?:plus|moins)",
    ),
    ranking(
        "effectifs-groupes",
        "effectifs-groupes-classement",
        "grande?s?",
        "petite?s?",
        "nombreux",
        "membres?",
        "effectifs?",
        "taille",
        "deputes?",
    ),
    ranking(
        "participation-presence",
        "presence-groupes",
        "absente?s?",
        "absences?",
        "presente?s?",
        "presence",
        "assidue?s?",
    ),
    ranking(
        "participation-presence",
        "participation-presence-classement",
        "vote(?:nt)?",
        "participe(?:nt)?",
        "participation",
    ),
];

/** La phrase compare les groupes entre eux. */
export const GROUP_COMPARISON = {
    subject: /\b(groupes?|partis?)\b/,
    superlative: /\b(plus|moins|mieux|majorite|classement|palmares|top)\b/,
    /** « quels députés du groupe… » parle de personnes, pas de groupes. */
    people: /(?:^qui\b)|(?:\b(?:quels?|quelles?) (?:sont les )?(?:deputes?|deputees?|elus?|elues?)\b)/,
};

/** Mots d'une comparaison qui n'en sont pas le sujet. */
export const COMPARISON_WORDS = new Set(
    (
        "plus moins mieux majorite classement palmares top compte comptent nombre souvent pour contre " +
        "prend prennent depose deposent pose posent gagne paye votent vote deputes depute adopter adoptes adopte proche proches doyen doyenne benjamin benjamine depute deputee elu elue parti partis groupe groupes"
    ).split(" "),
);
