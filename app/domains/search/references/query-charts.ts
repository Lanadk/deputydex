/*
 * Quelle tournure mène à quels graphiques. `deputy` et `group` désignent des
 * sections de leur fiche, `assembly` un thème des chiffres clés. Un test vérifie
 * que chaque section et chaque thème du site est atteignable d'ici.
 *
 * L'ordre compte : une expression lue retire ses mots aux suivantes.
 */
export type ChartRule = {
    pattern: RegExp;
    deputy?: string[];
    group?: string[];
    assembly?: string;
    /** La section précise du thème ssembly ; absente : ses premières. */
    section?: string;
    /** Pour un groupe dont la fiche n'a pas la donnée : la section des chiffres clés qui les compare. */
    groups?: { theme: string; section: string };
};

const anyOf = (...parts: string[]) => new RegExp(`\\b(?:${parts.join("|")})\\b`);

export const CHART_RULES: ChartRule[] = [
    // Les tournures précises d'abord : elles prennent leurs mots avant « questions ».
    {
        pattern: anyOf(
            "delais? de reponses?(?: du gouvernement)?(?: aux questions)?",
            "reponses? du gouvernement(?: aux questions)?",
        ),
        deputy: ["questions-reponses"],
        assembly: "questions-gouvernement",
        section: "questions-reponses",
    },
    {
        pattern: anyOf("themes?(?: les plus)? (?:interroges?|abordes?|des questions)"),
        deputy: ["questions"],
        assembly: "questions-gouvernement",
        section: "questions-vue-ensemble",
    },
    {
        pattern: anyOf("co ?(?:signe(?:nt|s)?|signatures?|signataires?)(?: avec qui)?"),
        assembly: "amendements",
        section: "amendements-collaborations",
    },
    // Avant la présence : « retenues pour absence » parle d'argent.
    {
        pattern: anyOf("retenues?(?: (?:pour|sur) (?:les )?absences?)?"),
        deputy: ["remuneration"],
        assembly: "remuneration-deputes",
        groups: { theme: "remuneration-deputes", section: "remuneration-groupes" },
    },
    {
        pattern: anyOf("sources? de (?:la )?presence", "sources?"),
        deputy: ["presence-sources"],
        assembly: "participation-presence",
    },
    {
        pattern: anyOf("presence (?:par mois|mois par mois|mensuelle)", "mois par mois", "par mois", "mensuelle?"),
        deputy: ["presence-mois"],
        group: ["presence"],
        assembly: "participation-presence",
    },
    {
        pattern: anyOf("presences?", "absences?", "absenteisme", "assiduite", "presents?", "absents?"),
        deputy: ["presence-synthese"],
        group: ["presence"],
        assembly: "participation-presence",
    },
    {
        pattern: anyOf("participation(?: aux (?:votes|scrutins))?"),
        deputy: ["participation-scrutins"],
        group: ["votes-bilan"],
        assembly: "participation-presence",
    },
    {
        pattern: anyOf("remunerations?", "salaires?", "indemnites?", "gagne(?:nt)?", "touche(?:nt)?", "paie", "paye(?:s|nt)?", "revenus?"),
        deputy: ["remuneration"],
        assembly: "remuneration-deputes",
        groups: { theme: "remuneration-deputes", section: "remuneration-groupes" },
    },
    {
        pattern: anyOf("calendrier", "activite"),
        deputy: ["activite-calendrier"],
        group: ["groupe-activity"],
    },
    {
        pattern: anyOf("cohesion(?: de vote)?", "loyaute", "fidelite", "frondeurs?", "discipline", "rebellion"),
        deputy: ["votes-comportement"],
        group: ["votes-cohesion"],
        assembly: "cohesion-groupes",
    },
    {
        pattern: anyOf("positions? de vote", "abstentions?", "positions?"),
        deputy: ["votes-comportement"],
        group: ["votes-bilan"],
        assembly: "positions-de-vote",
    },
    {
        pattern: anyOf("proximite(?: de vote)?", "alliances?", "votent (?:ensemble|pareil)"),
        deputy: ["votes-comportement"],
        group: ["comportement-politique"],
        assembly: "proximite-entre-groupes",
    },
    {
        pattern: anyOf("expression des votes", "comportement(?: politique| de vote| au vote)?", "votes?"),
        deputy: ["votes-comportement", "votes-recents"],
        group: ["comportement-politique", "votes-bilan"],
        assembly: "expression-votes",
    },
    {
        pattern: anyOf("amendements?(?: adoptes?| rejetes?)?"),
        deputy: ["amendements"],
        assembly: "amendements",
    },
    {
        pattern: anyOf("questions?"),
        deputy: ["questions", "questions-reponses"],
        assembly: "questions-gouvernement",
    },
    {
        pattern: anyOf("prises? de parole", "temps de parole", "parole", "interventions?", "discours"),
        deputy: ["prises-de-parole"],
        assembly: "prises-de-parole",
    },
    {
        pattern: anyOf("mandats?", "cumul(?: des mandats)?", "parcours", "biographie", "anciennete"),
        deputy: ["mandats"],
        group: ["groupe-composition"],
        assembly: "cumul-mandats",
    },
    {
        pattern: anyOf("dossiers?(?: legislatifs?)?", "propositions? de loi"),
        deputy: ["dossiers-legislatifs"],
    },
    {
        pattern: anyOf("hatvp", "patrimoine", "declarations?(?: d interets?)?"),
        deputy: ["hatvp"],
    },
    {
        pattern: anyOf("feminisation"),
        group: ["groupe-composition"],
        assembly: "feminisation-groupes",
    },
    {
        pattern: anyOf("parite", "femmes(?: deputees)?"),
        group: ["groupe-composition"],
        assembly: "femmes-assemblee",
    },
    {
        pattern: anyOf("moyenne d age", "pyramide des ages", "ages?"),
        group: ["groupe-composition"],
        assembly: "age-des-deputes",
    },
    {
        pattern: anyOf("professions?", "metiers?", "categories? socio(?: professionnelles?)?"),
        group: ["groupe-composition"],
        assembly: "categories-socio-pro",
    },
    {
        pattern: anyOf("effectifs?", "membres", "taille", "composition"),
        group: ["groupe-composition", "groupe-members"],
        assembly: "effectifs-groupes",
    },
];

/** « les statistiques de… » sans préciser lesquelles : un aperçu. */
export const CHART_OVERVIEW: ChartRule = {
    pattern: anyOf("statistiques?", "stats?", "graphiques?", "chiffres"),
    deputy: ["presence-synthese", "votes-comportement"],
    group: ["groupe-composition", "presence", "votes-cohesion"],
};

/** Ces mots accompagnent une demande de graphique sans en être le sujet. */
export const CHART_WORDS = new Set(
    (
        "graphique graphiques courbe courbes statistique statistiques stats chiffre chiffres taux evolution " +
        "mois annee annees moyenne total nombre combien plus moins voir montre affiche classement palmares top"
    ).split(" "),
);
