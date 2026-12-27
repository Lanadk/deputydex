/*
 * Les briques « Quoi », « Mesure », « Action », « Résultat » et « Calcul ».
 * Ce que la recherche ne trouve pas elle-même, elle le mène à la page du site
 * qui répond.
 */
export type Destination = { label: string; href: string };

const anyOf = (...parts: string[]) => new RegExp(`\\b(?:${parts.join("|")})\\b`);

const figures = (slug: string, label: string): Destination => ({
    label,
    href: `/statistics/chiffres-cles/${slug}`,
});
const SCRUTINS: Destination = { label: "Les scrutins", href: "/scrutins" };
const RANKING: Destination = { label: "Le classement", href: "/classement" };
const DEBATES: Destination = { label: "Les débats", href: "/debats" };
const AMENDMENTS = figures("amendements", "Chiffres des amendements");
const PARTICIPATION = figures("participation-presence", "Participation et présence");
const SPEECH = figures("prises-de-parole", "La parole en séance");

export type Topic = {
    brick: "Quoi" | "Mesure" | "Action" | "Résultat";
    /** Ce que la recherche ne couvre pas, pour le dire ; absent si la page suffit. */
    uncovered?: string;
    destinations: Destination[];
    /** Reconnu partout : l'expression ne peut pas être un simple sujet. */
    pattern?: RegExp;
    /** Reconnu seulement avec un député ou un groupe nommé (« la participation de… »). */
    withEntity?: RegExp;
};

export const TOPICS: Topic[] = [
    // ─── Quoi ───
    {
        brick: "Quoi",
        destinations: [AMENDMENTS],
        pattern: anyOf("amendements?(?! constitutionnels?)", "sous amendements?"),
    },
    {
        brick: "Quoi",
        destinations: [SCRUTINS],
        pattern: anyOf("scrutins?(?: publics?| solennels?| ordinaires?)?", "motions? de (?:censure|rejet)"),
    },
    {
        brick: "Quoi",
        destinations: [DEBATES, SPEECH],
        pattern: anyOf("^(?:les )?debats", "seances? (?:publiques?|du)", "comptes? rendus?", "hemicycle"),
    },
    {
        brick: "Quoi",
        destinations: [SCRUTINS],
        pattern: anyOf(
            "(?:projets?|propositions?) de (?:loi|resolution)",
            "dossiers? legislatifs?",
            "textes? de loi",
            "navette parlementaire",
            "^ou en est",
        ),
    },
    {
        brick: "Quoi",
        uncovered: "les commissions",
        destinations: [{ label: "Les députés", href: "/deputes" }],
        pattern: anyOf("commissions? (?:des|de la|de l|du|d enquete|permanentes?|speciales?|mixtes? paritaires?)"),
    },
    {
        brick: "Quoi",
        uncovered: "les réunions et l'ordre du jour",
        destinations: [DEBATES],
        pattern: anyOf("reunions? (?:de|des|du)", "ordre du jour", "agenda (?:de l assemblee|parlementaire)"),
    },
    {
        brick: "Quoi",
        destinations: [{ label: "Les législatures et gouvernements", href: "/legislatures" }],
        pattern: anyOf(
            "liste des ministres",
            "composition du gouvernement",
            "qui est (?:le |la )?(?:premier )?ministre",
        ),
    },
    {
        brick: "Quoi",
        destinations: [{ label: "Les groupes", href: "/groupes" }],
        pattern: anyOf("liste des groupes", "groupes (?:politiques|parlementaires)"),
    },

    // ─── Mesure ───
    {
        brick: "Mesure",
        uncovered: "la participation aux votes",
        destinations: [PARTICIPATION, RANKING],
        pattern: anyOf("(?:taux de )?participation (?:aux (?:votes|scrutins)|des (?:deputes|groupes))", "assiduite"),
        withEntity: anyOf("(?:taux de )?participation"),
    },
    {
        brick: "Mesure",
        uncovered: "la présence",
        destinations: [PARTICIPATION],
        pattern: anyOf(
            "(?:taux de )?presence (?:des deputes|des groupes|en (?:seance|commission)|a l assemblee)",
            "absenteisme(?: des deputes| parlementaire)?",
            "absences? des deputes",
        ),
        withEntity: anyOf("presence|absences?|absenteisme"),
    },
    {
        brick: "Mesure",
        uncovered: "la cohésion des groupes",
        destinations: [figures("cohesion-groupes", "Cohésion des groupes")],
        pattern: anyOf("cohesion (?:des groupes|du groupe|de vote)", "frondeurs?", "discipline de (?:vote|groupe)"),
        withEntity: anyOf("cohesion|loyaute|fidelite|rebellion"),
    },
    {
        brick: "Mesure",
        uncovered: "la proximité entre groupes",
        destinations: [figures("proximite-entre-groupes", "Proximité de vote entre groupes")],
        pattern: anyOf(
            "proximite (?:entre (?:les )?groupes|de vote)",
            "votent (?:ensemble|pareil)",
            "alliances? de vote",
        ),
        withEntity: anyOf("proximite|alliances?"),
    },
    {
        brick: "Mesure",
        uncovered: "les positions de vote",
        destinations: [
            figures("positions-de-vote", "Positions de vote"),
            figures("expression-votes", "Expression des votes"),
        ],
        pattern: anyOf("positions? de vote", "abstentions? (?:des|du)"),
        withEntity: anyOf("abstentions?|positions?"),
    },
    {
        brick: "Mesure",
        destinations: [AMENDMENTS],
        pattern: anyOf("amendements? (?:adoptes?|rejetes?|retires?|tombes?|irrecevables?)", "taux d adoption"),
    },
    {
        brick: "Mesure",
        uncovered: "la rémunération",
        destinations: [figures("remuneration-deputes", "La rémunération des députés")],
        pattern: anyOf(
            "(?:salaires?|remunerations?|indemnites?|paie|revenus?|retenues?) (?:des|d un|d une|du) deputee?s?",
            "combien gagne(?:nt)?(?: un| une| les)? deputee?s?",
            "frais de mandat",
        ),
        withEntity: anyOf("salaire|remuneration|indemnites?|gagne|paie|revenus?"),
    },
    {
        brick: "Mesure",
        uncovered: "l'âge des députés",
        destinations: [figures("age-des-deputes", "L'âge des députés")],
        pattern: anyOf(
            "(?:age|moyenne d age|pyramide des ages) (?:des deputes|des groupes|a l assemblee)",
            "doyen de l assemblee",
        ),
        withEntity: anyOf("age|moyenne d age"),
    },
    {
        brick: "Mesure",
        uncovered: "la parité",
        destinations: [
            figures("femmes-assemblee", "Les femmes à l'Assemblée"),
            figures("feminisation-groupes", "Féminisation des groupes"),
        ],
        pattern: anyOf(
            "parite (?:a l assemblee|des groupes|des deputes)",
            "femmes a l assemblee",
            "nombre de (?:femmes deputees|deputees)",
        ),
        withEntity: anyOf("parite|feminisation"),
    },
    {
        brick: "Mesure",
        uncovered: "les scores des députés",
        destinations: [RANKING, { label: "La méthode du score", href: "/methodologie" }],
        pattern: anyOf("score (?:des|d un|d une|du) deputee?s?", "classement des (?:deputes|groupes)", "palmares"),
        withEntity: anyOf("score|note|rang"),
    },
    {
        brick: "Mesure",
        uncovered: "les badges",
        destinations: [{ label: "Les députés", href: "/deputes" }],
        pattern: anyOf("badges?"),
    },
    {
        brick: "Mesure",
        uncovered: "les professions des députés",
        destinations: [figures("categories-socio-pro", "Catégories socio-professionnelles")],
        pattern: anyOf(
            "(?:professions?|metiers?|categories? socio(?: professionnelles?)?) (?:des|du) (?:deputes|groupes?)",
        ),
    },
    {
        brick: "Mesure",
        uncovered: "la taille des groupes",
        destinations: [figures("effectifs-groupes", "La taille des groupes")],
        pattern: anyOf(
            "(?:taille|effectifs?|nombre de (?:deputes|membres)) (?:des groupes|du groupe)",
            "combien de deputes",
        ),
        withEntity: anyOf("effectifs?|membres"),
    },
    {
        brick: "Mesure",
        uncovered: "le cumul et l'ancienneté des mandats",
        destinations: [figures("cumul-mandats", "Le cumul des mandats")],
        pattern: anyOf("cumul des mandats", "anciennete (?:des deputes|des groupes)"),
        withEntity: anyOf("anciennete|mandats?|parcours|biographie"),
    },
    {
        brick: "Mesure",
        uncovered: "les déclarations d'intérêts",
        destinations: [{ label: "Les députés", href: "/deputes" }],
        pattern: anyOf(
            "declarations? d interets?",
            "patrimoine des deputes",
            "conflits? d interets? des deputes",
            "hatvp",
        ),
        withEntity: anyOf("patrimoine|declarations?"),
    },

    // ─── Action ───
    {
        brick: "Action",
        uncovered: "les votes",
        destinations: [SCRUTINS],
        pattern: anyOf(
            "(?:a|ont|avait|avaient|qui) (?:vote|votes|voter|votent)(?: pour| contre)?",
            "qui (?:s est|se sont) abstenus?",
            "resultats? (?:du|des) votes?",
        ),
        withEntity: anyOf("votes?(?: pour| contre)?|vote|abstient"),
    },
    {
        brick: "Action",
        uncovered: "les co-signatures",
        destinations: [AMENDMENTS],
        pattern: anyOf("co ?signe(?:s|e|es|r|nt)?", "co ?signatures?", "co ?signataires?"),
    },
    {
        brick: "Action",
        uncovered: "les rapports",
        destinations: [RANKING],
        pattern: anyOf(
            "rapporteurs?",
            "rapportee?s?",
            "rapports? (?:parlementaires?|d information)",
            "missions? d information",
        ),
    },
    {
        brick: "Action",
        destinations: [SPEECH, DEBATES],
        pattern: anyOf(
            "qui a (?:dit|declare)",
            "temps de parole",
            "prises? de parole",
            "pris la parole",
            "interventions? (?:en seance|a l assemblee|des deputes)",
            "discours",
            "interruptions?",
        ),
        withEntity: anyOf("interventions?|a dit|a declare"),
    },

    // ─── Résultat ───
    {
        brick: "Résultat",
        destinations: [SCRUTINS, AMENDMENTS],
        pattern: anyOf(
            "(?:a |ont )?ete (?:adoptee?s?|rejetee?s?|retiree?s?)",
            "(?:loi|texte|motion|amendement) (?:adoptee?|rejetee?|retiree?|promulguee?)",
            "censure adoptee",
        ),
    },
];

/**
 * Ce que seule une page affiche : quand la phrase ne demande que cela, la
 * recherche y mène sans interroger les textes. Ancré sur la phrase entière :
 * « ce qu'a dit le président de l'Assemblée sur l'eau » reste une recherche.
 */
export const PAGE_ANSWERS: { pattern: RegExp; answer: string; destinations: Destination[] }[] = [
    {
        pattern: new RegExp(
            "^(?:(?:qui est|qui sont|quelle est|quel est|quand a eu lieu|liste) )?(?:(?:le|la|les|l|des) )?" +
                "(?:dates? (?:de (?:la )?|des ))?(?:president(?:e)? de l assemblee(?: nationale)?|" +
                "questeurs(?: de l assemblee)?|(?:ministres|composition) du gouvernement(?: \\w+)?|" +
                "dissolution(?: de l assemblee)?|legislatures?)$",
        ),
        answer: "La réponse est sur la page Législatures.",
        destinations: [{ label: "Les législatures et gouvernements", href: "/legislatures" }],
    },
];

// ─── Calcul ─────────────────────────────────────────────────────────────────

/** « le plus », « top 10 » : avec « députés » ou « qui », la phrase demande un classement. */
export const RANKING_PATTERN = anyOf(
    "(?:le|la|les) plus(?: (?:de fois|souvent|actifs?|actives?|mobilisee?s?|engagee?s?|impliquee?s?|prolifiques?|assidue?s?))?",
    "(?:le )?top(?: (\\d{1,3}))?",
    "(?:le )?podium",
    "(?:le )?classement",
    "champions?",
    "en tete",
    "majorite",
);

/** « le moins » : la recherche ne classe pas les moins actifs, le classement du site si. */
export const LEAST_PATTERN = anyOf(
    "(?:le|la|les) moins(?: (?:souvent|actifs?|actives?|presents?))?",
    "flop",
    "derniers? du classement",
);

/** « combien » : le nombre de résultats y répond, le mot n'est pas cherché. */
export const COUNT_PATTERN = anyOf(
    "combien(?: y a t il)?(?: de fois| de| d)?",
    "(?:le )?(?:nombre|total|volume|quantite) (?:de|d)",
);

/** « moyenne » : renvoie aux chiffres clés. */
export const AVERAGE_PATTERN = anyOf("(?:en )?moyenne(?: de| des)?", "ratio", "pourcentage", "proportion", "part des");

export const YEARS_PATTERN = anyOf(
    "(?:l )?evolution (?:du nombre|des questions|dans le temps)(?: de| des| d)?",
    "au fil (?:des annees|du temps)",
    "par (?:an|annee)",
    "annee (?:par|apres) annee",
    "historique des questions",
);

export const BY_GROUP_PATTERN = anyOf(
    "compar(?:er|e|ez|aison|atif)(?: entre| des| de)?",
    "(?:repartition )?par (?:groupes?|partis?)",
    "quels? (?:groupes?|partis?)",
    "entre les (?:groupes|partis)",
    "versus|vs",
);

export const BY_MINISTRY_PATTERN = anyOf("(?:repartition )?par ministeres?", "quels? ministeres?", "quels? ministres?");
