import { defineStat } from "@/app/(ui)/_shared/statistics/catalog/define-stat";
import { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { presenceMoyenneStats } from "@/app/(ui)/_shared/statistics/catalog/domains/presence-moyenne.stats";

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
    defineStat("legislatures", "questions-reponses-etats", {
        scope: "aggregate",
        title: "Où en sont les questions écrites",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        description: "Avec réponse, en attente ou closes sans réponse.",
        methodology: "Questions écrites seulement. Une question close sans réponse a été retirée ou a pris fin avec le mandat de son auteur.",
        dataShape: "distribution",
        unit: "questions",
    }),
    defineStat("legislatures", "questions-reponses-delais", {
        scope: "aggregate",
        title: "Délais de réponse aux questions écrites",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        description: "Combien de réponses arrivent en un mois, en deux, ou plus tard.",
        methodology: "Du dépôt de la question à la publication de la réponse. Questions sans réponse non comptées.",
        dataShape: "distribution",
        unit: "questions",
        excludedDisplayTypes: ["pie", "donut"],
    }),
    defineStat("legislatures", "questions-delai-median", {
        scope: "aggregate",
        title: "Délai médian de réponse aux questions écrites",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        description: "La moitié des réponses arrivent en moins de temps que ce délai.",
        methodology: "Questions écrites ayant reçu une réponse : celles qui attendent encore ne sont pas comptées.",
        dataShape: "scalar",
        unit: "jours",
    }),
    defineStat("legislatures", "questions-attente", {
        scope: "aggregate",
        title: "Questions écrites en attente depuis plus de 2 mois",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        description: "Les questions écrites restées sans réponse au-delà de deux mois.",
        methodology: "Attente mesurée à la dernière date connue des données. Questions retirées ou closes non comptées.",
        dataShape: "scalar",
        unit: "questions",
    }),
    defineStat("legislatures", "questions-ministeres", {
        scope: "aggregate",
        title: "Les ministères les plus interrogés",
        category: "Questions",
        keywords: ["questions", "réponses", "délais", "ministères", "gouvernement"],
        description: "Les 15 ministères qui reçoivent le plus de questions écrites, avec leur taux de réponse.",
        methodology: "Un ministère est son intitulé exact, qui change d'un gouvernement à l'autre : un intitulé récent a eu moins de temps pour répondre.",
        dataShape: "distribution",
        unit: "questions",
        excludedDisplayTypes: ["pie", "donut"],
    }),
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

    // ── Présence moyenne de la législature choisie (ou de toutes) ──
    ...presenceMoyenneStats("legislatures"),
];
