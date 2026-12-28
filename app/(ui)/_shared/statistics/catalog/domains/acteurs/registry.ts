import { AGE_RULE } from "@/app/_shared/statistics/age-rule";
import { defineStat } from "@/app/(ui)/_shared/statistics/catalog/define-stat";
import { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { PRESENCE_METHODOLOGIE, presenceMoyenneStats } from "@/app/(ui)/_shared/statistics/catalog/domains/presence-moyenne.stats";
import { REMUNERATION_METHODOLOGIE, REMUNERATION_SIMULATION_METHODOLOGIE } from "@/app/(ui)/_shared/statistics/catalog/domains/remuneration.methodologie";

const PRESENCE_ANNEES =
    " Valeur = jours de présence (toutes sources, attendus ou non, un jour compté une fois) divisés par les mois " +
    "actifs de la période (mois avec une séance ou un jour attendu : août exclu) — comparable d'une année complète " +
    "à une année entamée. Libellé préfixé par la législature (2024 relève de la 16ᵉ puis de la 17ᵉ).";

/** Participation aux scrutins d'un député ; `methodology` complète la méthode commune de la présence. */
function scrutinsDepute(
    slug: string,
    dataShape: StatDefinition["dataShape"],
    unit: string,
    textes: Pick<StatDefinition, "title" | "description" | "methodology">,
): StatDefinition {
    return defineStat("acteurs", slug, {
        ...textes,
        methodology: PRESENCE_METHODOLOGIE + textes.methodology,
        scope: "entity",
        allLegislatures: true,
        category: "Présence",
        keywords: ["participation", "scrutins", "votes", "délégation", "mensuel", "député"],
        dataShape,
        unit,
        entityIdLabel: "Choisir un député",
    });
}

export const ACTEURS_STATS: StatDefinition[] = [
    defineStat("acteurs", "remuneration-mensuelle", {
        scope: "entity",
        title: "Rémunération estimée, mois par mois",
        category: "Rémunération",
        keywords: ["rémunération", "salaire", "indemnité", "brut", "retenue", "député"],
        description: "Brut estimé de ce député chaque mois de la législature : indemnité parlementaire, fonction rémunérée, moins les retenues pour absence aux votes solennels.",
        methodology: REMUNERATION_METHODOLOGIE + " Un mois partiel de mandat est proratisé au nombre de jours.",
        dataShape: "timeseries",
        unit: "€",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "remuneration-simulation-participation", {
        scope: "aggregate",
        title: "Et si la retenue portait sur tous les scrutins ? Participation de chaque député",
        category: "Rémunération",
        keywords: ["retenue", "absence", "simulation", "tous les scrutins", "votes solennels", "participation", "article 159", "députés"],
        description: "Un point par député et par session terminée : en abscisse, sa participation aux votes solennels (règle réelle) ; " +
            "en ordonnée, sa participation à tous les scrutins publics (règle simulée). Sous 66,7 % en ordonnée, la retenue simulée s'applique.",
        methodology: REMUNERATION_SIMULATION_METHODOLOGIE,
        dataShape: "points",
        unit: "%",
    }),
    defineStat("acteurs", "remuneration-simulation-retenues", {
        scope: "aggregate",
        title: "Et si la retenue portait sur tous les scrutins ? Montant des retenues",
        category: "Rémunération",
        keywords: ["retenue", "absence", "simulation", "tous les scrutins", "montant", "article 159", "rémunération"],
        description: "Total estimé des retenues sur la législature : règle réelle (votes solennels) et règle simulée (tous les scrutins publics).",
        methodology: REMUNERATION_SIMULATION_METHODOLOGIE + " Montants : toutes les sessions de la législature, session en cours comprise (provisoire).",
        dataShape: "distribution",
        excludedDisplayTypes: ["pie", "donut"],
        unit: "€",
    }),
    defineStat("acteurs", "questions-depute-types", {
        scope: "entity",
        title: "Les questions d'un député, par type",
        category: "Questions",
        keywords: ["questions", "gouvernement", "écrites", "orales", "député"],
        description: "Questions écrites, au Gouvernement et orales sans débat posées par ce député sur la législature.",
        methodology: "Toutes les questions dont il est l'auteur en open data, retirées ou closes comprises.",
        dataShape: "distribution",
        unit: "questions",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "questions-depute-themes", {
        scope: "entity",
        title: "Les thèmes des questions d'un député",
        category: "Questions",
        keywords: ["questions", "thèmes", "rubriques", "sujets", "député"],
        description: "Tous les thèmes sur lesquels ce député interroge le Gouvernement, du plus fréquent au plus rare.",
        methodology: "Thème : rubrique attribuée par l'Assemblée à la question. Tous types confondus ; les questions sans rubrique ne comptent pas.",
        dataShape: "distribution",
        unit: "questions",
        excludedDisplayTypes: ["pie", "donut"],
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "age-distribution", {
        scope: "aggregate",
        title: "Répartition par tranche d'âge",
        category: "Démographie",
        keywords: ["âge", "démographie", "tranche d'âge", "députés"],
        description: "Répartition des député·es par tranche d'âge, des plus jeunes aux plus expérimenté·es.",
        methodology:
            "Âge calculé à partir de la date de naissance déclarée de chaque député, " +
            "regroupé par tranches de 10 ans (moins de 30 ans, 30-39, 40-49, 50-59, 60-69, 70 ans et plus). " + AGE_RULE,
        dataShape: "distribution",
        unit: "députés",
    }),
    defineStat("acteurs", "parite", {
        scope: "aggregate",
        title: "Parité femmes / hommes",
        category: "Démographie",
        keywords: ["parité", "genre", "démographie", "députés"],
        description: "Nombre d'hommes et de femmes parmi les député·es de la législature choisie.",
        methodology: "Nombre de député·es par genre déclaré (homme/femme), tous groupes confondus : ceux en fonction aujourd'hui " +
            "pour la législature en cours, ceux en fonction au dernier jour pour une législature terminée.",
        dataShape: "distribution",
        unit: "députés",
    }),
    defineStat("acteurs", "mandats", {
        scope: "entity",
        title: "Nombre de mandats cumulés",
        category: "Profil",
        keywords: ["mandat", "ancienneté", "profil", "député"],
        description: "Nombre de mandats de député exercés à l'Assemblée nationale par ce député, dans les législatures présentes sur le site.",
        methodology: "Mandats de député seulement, mandat actuel compris. Les législatures absentes du site ne sont pas comptées : " +
            "ce n'est pas toute l'ancienneté. Un retour en cours de législature, après un passage au Gouvernement par exemple, compte comme un nouveau mandat.",
        allLegislatures: true,
        dataShape: "scalar",
        unit: "mandats",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "professions", {
        scope: "aggregate",
        title: "Catégories socio-professionnelles",
        category: "Profil",
        keywords: ["profession", "métier", "socio-professionnel", "profil", "députés"],
        description: "Origines professionnelles des député·es avant leur mandat à l'Assemblée.",
        methodology: "Catégorie socio-professionnelle INSEE déclarée, sur l'ensemble des député·es actuellement en mandat à l'Assemblée (législature sélectionnée).",
        dataShape: "distribution",
        unit: "députés",
    }),
    defineStat("acteurs", "professions-famille", {
        scope: "aggregate",
        title: "Familles socio-professionnelles",
        category: "Profil",
        keywords: ["profession", "métier", "famille", "socio-professionnel", "profil", "députés"],
        description: "Origines professionnelles des député·es, regroupées par grande famille (le niveau auquel l'INSEE publie des données comparables pour la population française).",
        methodology: "Famille socio-professionnelle INSEE déclarée, sur l'ensemble des député·es actuellement en mandat à l'Assemblée (législature sélectionnée) — regroupement plus large que « Catégories socio-professionnelles » (acteurs.professions).",
        dataShape: "distribution",
        unit: "députés",
    }),

    // ── Présence ──────────────────────────────────────────────────────────
    defineStat("acteurs", "presence", {
        scope: "entity",
        allLegislatures: true,
        title: "Taux de présence",
        category: "Présence",
        keywords: ["présence", "assiduité", "absence", "évolution", "mensuel", "député"],
        description: "Mois par mois, la part des jours où ce député était attendu (séance avec vote, convocation en commission) où il a effectivement été présent.",
        methodology: PRESENCE_METHODOLOGIE + " Taux = jours présents ÷ jours attendus du mois ; un mois sans jour attendu (vacances) n'a pas de point.",
        dataShape: "timeseries",
        unit: "%",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "presence-jours-mensuels", {
        scope: "entity",
        allLegislatures: true,
        title: "Jours de présence par mois",
        category: "Présence",
        keywords: ["présence", "jours", "volume", "mensuel", "député"],
        description: "Jours de présence de ce député, mois par mois — toutes sources confondues : vote, prise de parole, commission.",
        methodology: PRESENCE_METHODOLOGIE + " Volume : tout jour de présence, attendu ou non, compté une fois même si le député a voté, parlé et siégé en commission le même jour.",
        dataShape: "timeseries",
        unit: "jours",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "presence-sources", {
        scope: "entity",
        allLegislatures: true,
        title: "Jours de présence par source",
        category: "Présence",
        keywords: ["présence", "vote", "débat", "commission", "député"],
        description: "Origine des jours de présence de ce député : jours avec un vote, avec une prise de parole, en commission (un même jour peut cumuler plusieurs sources).",
        methodology: PRESENCE_METHODOLOGIE + " Une série par législature.",
        dataShape: "multi-series",
        unit: "jours",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "presence-composantes", {
        scope: "entity",
        allLegislatures: true,
        title: "Présence : séance, commission, scrutins",
        category: "Présence",
        keywords: ["présence", "séance", "commission", "scrutins", "excusé", "député"],
        description: "Le taux de présence de ce député et ses composantes : présence en séance, en commission (et excusé), participation aux scrutins — une série par législature.",
        methodology: PRESENCE_METHODOLOGIE + " Séance : jours de séance avec scrutin pendant le mandat. Commission : réunions où il est noté présent (ou excusé) parmi celles de ses organes. Scrutins : votes personnels parmi tous les scrutins publics de ses jours de mandat.",
        dataShape: "multi-series",
        unit: "%",
        entityIdLabel: "Choisir un député",
    }),
    scrutinsDepute("presence-scrutins-evolution", "timeseries", "%", {
        title: "Participation aux scrutins, mois par mois",
        description: "Mois par mois, la part des scrutins publics auxquels ce député a voté en personne.",
        methodology: " Participation : votes en personne parmi les scrutins publics (hors motions de censure) de ses jours de mandat où il pouvait voter.",
    }),
    scrutinsDepute("presence-scrutins-votes-mensuels", "multi-series", "votes", {
        title: "Votes en personne et par délégation, par mois",
        description: "Nombre de votes de ce député chaque mois, selon qu'il a voté lui-même ou délégué son vote à un collègue.",
        methodology: " Volume de votes (pour, contre, abstention) sur les scrutins publics hors motions de censure.",
    }),
    scrutinsDepute("presence-scrutins-volumes", "multi-series", "votes", {
        title: "Scrutins publics et votes",
        description: "Les scrutins publics tenus pendant le mandat de ce député, ses votes en personne et ses votes par délégation — une série par législature.",
        methodology: " Scrutins publics hors motions de censure, y compris ceux où le député ne pouvait pas voter (présidence, Gouvernement).",
    }),
    defineStat("acteurs", "presence-annee-civile", {
        scope: "entity",
        allLegislatures: true,
        title: "Présence par année civile",
        category: "Présence",
        keywords: ["présence", "année", "civile", "jours", "député"],
        description: "Jours de présence par mois, en moyenne, année civile par année civile (janvier → décembre).",
        methodology: PRESENCE_METHODOLOGIE + PRESENCE_ANNEES,
        dataShape: "timeseries",
        unit: "jours / mois",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "presence-annee-parlementaire", {
        scope: "entity",
        allLegislatures: true,
        title: "Présence par année parlementaire",
        category: "Présence",
        keywords: ["présence", "année", "parlementaire", "session", "jours", "député"],
        description: "Jours de présence par mois, en moyenne, par année parlementaire (1er octobre → 30 septembre, comme les sessions de l'Assemblée).",
        methodology: PRESENCE_METHODOLOGIE + PRESENCE_ANNEES,
        dataShape: "timeseries",
        unit: "jours / mois",
        entityIdLabel: "Choisir un député",
    }),
    defineStat("acteurs", "presence-annee-mandat", {
        scope: "entity",
        title: "Présence par année de mandat",
        category: "Présence",
        keywords: ["présence", "année", "mandat", "jours", "député"],
        description: "Jours de présence par mois, en moyenne, année de mandat par année de mandat (à partir de sa prise de fonction dans la législature).",
        methodology: PRESENCE_METHODOLOGIE + PRESENCE_ANNEES,
        dataShape: "timeseries",
        unit: "jours / mois",
        entityIdLabel: "Choisir un député",
    }),

    // ── Présence moyenne de tous les députés (« Tous les députés ») ──
    ...presenceMoyenneStats("acteurs"),
];
