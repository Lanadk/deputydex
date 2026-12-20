import type { MethodologieTheme } from "@/app/(ui)/(views)/methodologie/methodologie.types";

/**
 * Plan de la méthodologie. Les fiches sont des squelettes (`a-completer`) tant que leur
 * contenu n'est pas rédigé ; les vues citées viennent de `deputydex-data`
 * (`src/workflow/aggregat/repo.md` et `VALIDATION.md`).
 */
export const METHODOLOGIE_THEMES: [MethodologieTheme, ...MethodologieTheme[]] = [
    {
        id: "fonctionnement",
        title: "Fonctionnement du site",
        description: "Qui fait quoi, de la donnée publique de l'Assemblée nationale jusqu'à l'écran.",
        fiches: [
            {
                id: "chaine-de-traitement",
                title: "Chaîne de traitement des données",
                statut: "a-completer",
                technique: { documents: ["deputydex-data : README.md, src/workflow/import/README.md, src/workflow/aggregat/repo.md"] },
            },
            {
                id: "repartition-des-roles",
                title: "Qui fait quoi : front, données, déploiement",
                statut: "a-completer",
            },
            {
                id: "validation-des-calculs",
                title: "Comment un calcul est validé",
                statut: "a-completer",
                technique: { documents: ["deputydex-data : src/workflow/aggregat/VALIDATION.md"] },
            },
        ],
    },
    {
        id: "donnees",
        title: "Données sources",
        description: "Origine, fraîcheur et référentiels qui complètent l'open data.",
        fiches: [
            { id: "open-data-an", title: "Open data de l'Assemblée nationale", statut: "a-completer" },
            { id: "referentiels", title: "Référentiels hors open data (barèmes, pondérations)", statut: "a-completer" },
            { id: "fraicheur", title: "Fréquence et date de mise à jour", statut: "a-completer" },
        ],
    },
    {
        id: "votes",
        title: "Votes et scrutins",
        description: "Position, participation, fidélité au groupe, votes rebelles.",
        fiches: [
            {
                id: "participation-aux-votes",
                title: "Participation aux scrutins d'un député",
                statut: "a-completer",
                technique: { vues: ["agg_deputes_stats_votes"] },
            },
            {
                id: "fidelite-au-groupe",
                title: "Fidélité au groupe et vote rebelle",
                statut: "a-completer",
                technique: { vues: ["agg_deputes_stats_votes"] },
            },
            { id: "position-majoritaire", title: "Position majoritaire d'un groupe", statut: "a-completer" },
            {
                id: "tendances-recentes",
                title: "Activité récente (« ce mois-ci »)",
                statut: "a-completer",
                technique: { vues: ["agg_deputes_tendances_recentes"] },
            },
        ],
    },
    {
        id: "groupes",
        title: "Groupes politiques",
        description: "Effectifs, cohésion, participation, proximité entre groupes.",
        fiches: [
            { id: "effectifs", title: "Effectifs d'un groupe", statut: "a-completer" },
            { id: "cohesion", title: "Cohésion", statut: "a-completer" },
            { id: "participation-groupe", title: "Participation d'un groupe", statut: "a-completer" },
            { id: "proximite", title: "Proximité de votes entre groupes", statut: "a-completer" },
            {
                id: "bilan-des-votes",
                title: "Bilan des votes d'un groupe",
                statut: "a-completer",
                technique: { vues: ["agg_groupes_stats_votes_bilan"] },
            },
        ],
    },
    {
        id: "presence",
        title: "Présence",
        description: "Présence en séance, en commission, prises de parole.",
        fiches: [
            {
                id: "taux-de-presence",
                title: "Taux de présence d'un député",
                statut: "a-completer",
                technique: {
                    vues: ["mv_deputes_presence_jour", "agg_deputes_presence"],
                    documents: ["deputydex-data : src/sql/scripts/presence/README.md"],
                },
            },
            { id: "presence-groupes-assemblee", title: "Présence d'un groupe et de l'Assemblée", statut: "a-completer" },
        ],
    },
    {
        id: "remuneration",
        title: "Rémunération",
        description: "Estimation de l'indemnité et des retenues pour absence.",
        fiches: [
            {
                id: "remuneration-estimee",
                title: "Rémunération brute estimée",
                statut: "a-completer",
                technique: { vues: ["mv_deputes_remuneration_jour", "agg_deputes_remuneration"] },
            },
            {
                id: "retenue-article-159",
                title: "Retenue de l'article 159 et seuil des deux tiers",
                statut: "a-completer",
                technique: { vues: ["mv_deputes_scrutins_solennels_sessions", "agg_assemblee_remuneration_seuil"] },
            },
            {
                id: "simulation",
                title: "Simulation d'une règle non en vigueur",
                statut: "a-completer",
                technique: { vues: ["agg_deputes_remuneration_simulation", "agg_assemblee_remuneration_simulation"] },
            },
        ],
    },
    {
        id: "score",
        title: "Score d'activité et classement",
        description: "Un score de 0 à 100, ses thèmes, ses poids et ses seuils.",
        fiches: [
            {
                id: "score-depute",
                title: "Score d'activité d'un député",
                statut: "a-completer",
                technique: { vues: ["mv_deputes_score_valeurs", "agg_deputes_score_themes", "agg_deputes_score"] },
            },
            {
                id: "score-groupe",
                title: "Score d'un groupe",
                statut: "a-completer",
                technique: { vues: ["agg_groupes_score_themes", "agg_groupes_score"] },
            },
        ],
    },
    {
        id: "profil",
        title: "Profil des élus",
        description: "Âge, genre, professions, géographie.",
        fiches: [
            {
                id: "statistiques-demographiques",
                title: "Statistiques démographiques",
                statut: "a-completer",
                technique: {
                    vues: [
                        "agg_acteurs_stats_age",
                        "agg_acteurs_stats_genre",
                        "agg_acteurs_stats_professions",
                        "agg_acteurs_stats_geographie_election",
                        "agg_acteurs_stats_geographie_naissance",
                    ],
                },
            },
        ],
    },
    {
        id: "activite",
        title: "Calendrier d'activité et dossiers",
        description: "Activité jour par jour, contributions aux dossiers législatifs.",
        fiches: [
            {
                id: "calendrier-d-activite",
                title: "Calendrier d'activité",
                statut: "a-completer",
                technique: { vues: ["agg_activity_calendar_mv", "agg_activity_calendar_details_mv"] },
            },
            {
                id: "contributions-aux-dossiers",
                title: "Contributions d'un député à un dossier",
                statut: "a-completer",
                technique: { vues: ["agg_deputes_dossiers_contributions"] },
            },
        ],
    },
];
