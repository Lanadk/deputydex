import { defineStat } from "@/app/(ui)/_shared/statistics/catalog/define-stat";
import { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { presenceMoyenneStats } from "@/app/(ui)/_shared/statistics/catalog/domains/presence-moyenne.stats";

/** Une stat tirée du suivi des réponses aux questions écrites. */
function suiviStat(
    id: string,
    title: string,
    description: string,
    methodology: string,
    forme: Partial<Pick<StatDefinition, "dataShape" | "unit" | "excludedDisplayTypes">> = {},
): StatDefinition {
    return defineStat("legislatures", id, {
        scope: "aggregate",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        dataShape: "distribution",
        unit: "questions",
        title,
        description,
        methodology,
        ...forme,
    });
}

/** Une stat tirée des amendements de la législature choisie. */
function amendementsStat(
    id: string,
    title: string,
    description: string,
    methodology: string,
    forme: Pick<StatDefinition, "unit" | "excludedDisplayTypes">,
): StatDefinition {
    return defineStat("legislatures", id, {
        scope: "aggregate",
        category: "Amendements",
        keywords: ["amendements", "adoption", "groupes", "députés", "textes"],
        dataShape: "distribution",
        title,
        description,
        methodology,
        ...forme,
    });
}

/** Une stat de prise de parole ou de questions par groupe, sur la législature choisie. */
function paroleStat(
    id: string,
    title: string,
    description: string,
    methodology: string,
    forme: { category: "Débats" | "Questions"; unit: string; classement?: boolean },
): StatDefinition {
    return defineStat("legislatures", id, {
        scope: "aggregate",
        category: forme.category,
        keywords: ["débats", "parole", "mots", "orateurs", "gouvernement", "groupes", "questions", "réponses"],
        dataShape: "distribution",
        unit: forme.unit,
        title,
        description,
        methodology,
        ...(forme.classement ? { excludedDisplayTypes: ["pie" as const, "donut" as const] } : {}),
    });
}

const METHODE_PAROLE = "Paroles en séance publique, hors interruptions et présidence de séance. Un membre du Gouvernement " +
    "est reconnu à la qualité imprimée au compte rendu, même s'il a été député.";

// Branché sur agg_groupes_stats_parite, sommé par législature — voir
// STAT_HANDLERS dans app/api/statistics/[domain]/[statId]/route.ts.
export const LEGISLATURES_STATS: StatDefinition[] = [
    defineStat("legislatures", "parite", {
        scope: "aggregate",
        title: "Évolution de la parité",
        category: "Composition",
        keywords: ["parité", "évolution", "législatures"],
        description: "Montre si la part de femmes élues à l'Assemblée progresse ou recule d'une législature à l'autre.",
        methodology: "Pour chaque législature : nombre total de député·es femmes ayant siégé / nombre total de " +
            "député·es ayant siégé (tous groupes confondus, y compris Non inscrits) × 100 — une valeur par " +
            "législature, du début de la Vᵉ République à aujourd'hui.",
        dataShape: "timeseries",
        unit: "%",
        // Comparaison entre législatures : a du sens aussi en « Toutes ».
        allLegislatures: true,
    }),
    defineStat("legislatures", "presence", {
        scope: "aggregate",
        allLegislatures: true,
        title: "Taux de présence, législature par législature",
        category: "Présence",
        keywords: ["présence", "assiduité", "assemblée", "législatures"],
        description: "La part des jours attendus où les député·es ont été présent·es, toute l'Assemblée, d'une législature à l'autre. Ignore la législature choisie : toutes sont affichées, pour les comparer.",
        methodology: "Jour attendu : séance publique avec au moins un scrutin public (hors motions de censure), ou convocation en commission " +
            "d'un organe dont le député est membre. Présent : vote personnel (hors délégation), prise de parole ou " +
            "interruption en séance, présence en commission. Taux pondéré : somme des jours présents ÷ somme des " +
            "jours attendus de tous les députés de la législature.",
        dataShape: "timeseries",
        unit: "%",
    }),

    // ── Questions des députés sur la législature choisie ──
    defineStat("legislatures", "questions-types", {
        scope: "aggregate",
        title: "Questions des députés, par type",
        category: "Questions",
        keywords: ["questions", "gouvernement", "écrites", "orales", "députés"],
        description: "Combien de questions écrites, au Gouvernement et orales sans débat ont été posées.",
        methodology: "Toutes les questions publiées en open data pour la législature, retirées ou closes comprises.",
        dataShape: "distribution",
        unit: "questions",
    }),
    defineStat("legislatures", "questions-themes", {
        scope: "aggregate",
        title: "Les thèmes des questions des députés",
        category: "Questions",
        keywords: ["questions", "thèmes", "rubriques", "sujets", "gouvernement"],
        description: "Tous les thèmes sur lesquels les député·es interrogent le Gouvernement, du plus fréquent au plus rare.",
        methodology: "Thème : rubrique attribuée par l'Assemblée à la question. Tous types confondus ; les questions sans rubrique ne comptent pas.",
        dataShape: "distribution",
        unit: "questions",
        excludedDisplayTypes: ["pie", "donut"],
    }),
    defineStat("legislatures", "questions-parts-themes", {
        scope: "aggregate",
        title: "Part des thèmes dans les questions des députés",
        category: "Questions",
        keywords: ["questions", "thèmes", "rubriques", "part", "répartition"],
        description: "La part des thèmes les plus fréquents, tous les autres réunis.",
        methodology: "Thème : rubrique attribuée par l'Assemblée à la question. Tous types confondus ; les questions sans rubrique ne comptent pas.",
        dataShape: "distribution",
        unit: "questions",
    }),
    suiviStat("questions-reponses-etats", "Où en sont les questions écrites",
        "Avec réponse, en attente ou closes sans réponse.",
        "Questions écrites seulement. Une question close sans réponse a été retirée ou a pris fin avec le mandat de son auteur."),
    suiviStat("questions-reponses-delais", "Délais de réponse aux questions écrites",
        "Combien de réponses arrivent en un mois, en deux, ou plus tard.",
        "Du dépôt de la question à la publication de la réponse. Questions sans réponse non comptées.",
        { excludedDisplayTypes: ["pie", "donut"] }),
    suiviStat("questions-delai-median", "Délai médian de réponse aux questions écrites",
        "La moitié des réponses arrivent en moins de temps que ce délai.",
        "Questions écrites ayant reçu une réponse : celles qui attendent encore ne sont pas comptées.",
        { dataShape: "scalar", unit: "jours" }),
    suiviStat("questions-attente", "Questions écrites en attente depuis plus de 2 mois",
        "Les questions écrites restées sans réponse au-delà de deux mois.",
        "Attente mesurée à la dernière date connue des données. Questions retirées ou closes non comptées.",
        { dataShape: "scalar" }),
    suiviStat("questions-ministeres", "Les ministères les plus interrogés",
        "Les 15 ministères qui reçoivent le plus de questions écrites, avec leur taux de réponse.",
        "Un ministère est son intitulé exact, qui change d'un gouvernement à l'autre : un intitulé récent a eu moins de temps pour répondre.",
        { excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-issues", "Que deviennent les amendements",
        "Adoptés, rejetés, tombés, retirés, irrecevables ou en cours.",
        "Tous auteurs confondus, en commission et en séance.",
        { unit: "amendements" }),
    amendementsStat("amendements-adoption-auteurs", "Taux d'adoption des amendements selon l'auteur",
        "Député·es en leur nom, rapporteurs et Gouvernement.",
        "Adoptés ÷ amendements dont l'issue est connue.",
        { unit: "%", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-groupes", "Amendements déposés par groupe",
        "Les amendements que les membres de chaque groupe déposent en leur nom.",
        "Hors amendements de rapporteur et du Gouvernement.",
        { unit: "amendements" }),
    amendementsStat("amendements-groupes-adoption", "Taux d'adoption des amendements par groupe",
        "La part adoptée des amendements déposés en leur nom.",
        "Adoptés ÷ amendements dont l'issue est connue. Hors amendements de rapporteur.",
        { unit: "%", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-groupes-rapporteurs", "Taux d'adoption des rapporteurs, par groupe",
        "La part adoptée des amendements déposés comme rapporteur.",
        "Seulement les amendements de rapporteur : ils ne se comparent pas à ceux déposés en son nom.",
        { unit: "%", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-deputes-plus", "Les député·es qui déposent le plus d'amendements",
        "Les 15 premiers, en leur nom.",
        "Hors amendements de rapporteur.",
        { unit: "amendements", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-deputes-adoptes", "Les député·es qui font adopter le plus d'amendements",
        "Les 15 premiers, en leur nom.",
        "Hors amendements de rapporteur.",
        { unit: "amendements", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-rapporteurs-adoptes", "Les rapporteurs qui font adopter le plus d'amendements",
        "Les 15 premiers, comme rapporteur.",
        "Seulement les amendements de rapporteur.",
        { unit: "amendements", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-dossiers", "Les textes les plus amendés",
        "Les 15 dossiers législatifs qui reçoivent le plus d'amendements.",
        "Tous auteurs confondus, en commission et en séance.",
        { unit: "amendements", excludedDisplayTypes: ["pie", "donut"] }),
    amendementsStat("amendements-cosignatures", "Les co-signatures d'un groupe à l'autre",
        "Les 15 paires les plus fortes : part des amendements d'un groupe co-signés par un autre.",
        "Au moins un co-signataire de l'autre groupe, à la date du dépôt. Hors amendements de rapporteur.",
        { unit: "%", excludedDisplayTypes: ["pie", "donut"] }),
    defineStat("legislatures", "questions-deputes-plus", {
        scope: "aggregate",
        title: "Les député·es qui posent le plus de questions",
        category: "Questions",
        keywords: ["questions", "classement", "députés", "le plus"],
        description: "Les 15 député·es avec le plus de questions par mois de mandat.",
        methodology: "Questions écrites, au Gouvernement et orales sans débat ÷ mois de mandat actifs. Mêmes député·es classé·es que dans le score " +
            "d'activité : ni les mandats trop courts, ni la présidence de l'Assemblée.",
        dataShape: "distribution",
        unit: "par mois",
        excludedDisplayTypes: ["pie", "donut"],
    }),
    defineStat("legislatures", "questions-deputes-moins", {
        scope: "aggregate",
        title: "Les député·es qui posent le moins de questions",
        category: "Questions",
        keywords: ["questions", "classement", "députés", "le moins"],
        description: "Les 15 député·es avec le moins de questions par mois de mandat, parmi ceux qui en ont posé au moins une.",
        methodology: "Questions écrites, au Gouvernement et orales sans débat ÷ mois de mandat actifs. Mêmes député·es classé·es que dans le score " +
            "d'activité. Ceux sans aucune question sont comptés à part, sous le graphique.",
        dataShape: "distribution",
        unit: "par mois",
        excludedDisplayTypes: ["pie", "donut"],
    }),

    paroleStat("paroles-mots-camps", "Les mots prononcés par groupe et par le Gouvernement",
        "Ce que chaque camp dit en séance, en nombre de mots.",
        `${METHODE_PAROLE} Didascalies et ponctuation isolée ne sont pas des mots.`,
        { category: "Débats", unit: "milliers de mots" }),
    paroleStat("paroles-prises-camps", "Les prises de parole par groupe et par le Gouvernement",
        "Combien de fois chaque camp prend la parole.",
        `${METHODE_PAROLE} Les paragraphes qui se suivent d'un même orateur font une prise de parole.`,
        { category: "Débats", unit: "prises de parole" }),
    paroleStat("paroles-temps-camps", "Le temps de parole estimé par groupe et pour le Gouvernement",
        "Une estimation : l'Assemblée ne publie pas le temps de parole.",
        `${METHODE_PAROLE} Durée d'une prise de parole au début de la suivante dans la vidéo, retenue entre 80 et 300 mots par minute.`,
        { category: "Débats", unit: "heures" }),
    paroleStat("paroles-orateurs-mots", "Les orateurs qui prononcent le plus de mots",
        "Les 15 premiers, députés et membres du Gouvernement.", METHODE_PAROLE,
        { category: "Débats", unit: "mots", classement: true }),
    paroleStat("paroles-orateurs-prises", "Les orateurs qui prennent le plus souvent la parole",
        "Les 15 premiers, députés et membres du Gouvernement.", METHODE_PAROLE,
        { category: "Débats", unit: "prises de parole", classement: true }),
    paroleStat("paroles-gouvernement", "Les membres du Gouvernement qui parlent le plus",
        "Les 15 premiers, en nombre de mots.", METHODE_PAROLE,
        { category: "Débats", unit: "mots", classement: true }),
    paroleStat("questions-groupes", "Les questions posées par groupe",
        "Les trois types de questions réunis.", "Le groupe est celui de l'auteur au moment de la question.",
        { category: "Questions", unit: "questions" }),
    paroleStat("questions-groupes-reponses", "Les réponses obtenues par groupe",
        "Les questions de chaque groupe qui ont une réponse publiée.", "Le groupe est celui de l'auteur au moment de la question.",
        { category: "Questions", unit: "réponses" }),
    paroleStat("questions-groupes-mots", "Les mots des questions écrites, par groupe",
        "La longueur cumulée des questions écrites de chaque groupe.", "Questions écrites seules, sans la mise en forme.",
        { category: "Questions", unit: "mots" }),
    paroleStat("questions-groupes-mots-reponses", "Les mots des réponses du Gouvernement, par groupe",
        "La longueur cumulée des réponses écrites reçues par chaque groupe.", "Réponses aux questions écrites seules.",
        { category: "Questions", unit: "mots" }),
    paroleStat("questions-deputes-reponses", "Les député·es qui reçoivent le plus de réponses",
        "Les 15 premiers, parmi ceux classés sur les questions.", "Questions avec une réponse publiée, tous types confondus.",
        { category: "Questions", unit: "réponses", classement: true }),
    // ── Présence moyenne de la législature choisie (ou de toutes) ──
    ...presenceMoyenneStats("legislatures"),
];
