/**
 * Fichiers de calcul que le site affiche : le SQL de `deputydex-data` (chemin
 * sous `src/sql/scripts`) et quelques règles TypeScript de ce dépôt (chemin
 * depuis sa racine). Liste fermée : on ne lit aucun autre fichier.
 */
/** Le dossier des calculs sur GitHub, pour les liens vers le code. */
export const DEPOT_CALCULS = "https://github.com/Deputydex/deputydex-etl/blob/master/src/sql/scripts/";

export const CALCUL_SQL = {
    votesJour: "scrutins/aggregations/mv_scrutins_presence_jour.sql",
    scrutinsJour: "scrutins/aggregations/mv_scrutins_jours.sql",
    reunionsJour: "reunions/aggregations/mv_reunions_presence_jour.sql",
    paroleJour: "debats/aggregations/mv_debats_presence_jour.sql",
    seancesJour: "debats/aggregations/mv_debats_seances_jours.sql",
    presenceJour: "presence/aggregations/mv_deputes_presence_jour.sql",
    deputePresence: "presence/aggregations/agg_deputes_presence.sql",
    deputePresenceMensuelle: "presence/aggregations/agg_deputes_presence_mensuelle.sql",
    deputePresenceAnnuelle: "presence/aggregations/agg_deputes_presence_annuelle.sql",
    groupePresence: "presence/aggregations/agg_groupes_presence.sql",
    groupePresenceMensuelle: "presence/aggregations/agg_groupes_presence_mensuelle.sql",
    assembleePresence: "presence/aggregations/agg_assemblee_presence.sql",
    assembleePresenceMensuelle: "presence/aggregations/agg_assemblee_presence_mensuelle.sql",
    deputeVotes: "deputes/aggregations/agg_deputes_stats_votes.sql",
    proximiteGroupes: "groups/aggregations/agg_groupes_stats_proximite_votes_legislature.sql",
    cohesionMensuelle: "groups/aggregations/agg_groupes_stats_cohesion_mensuelle.sql",
    solennelsSessions: "remuneration/aggregations/mv_deputes_scrutins_solennels_sessions.sql",
    scoreValeurs: "score/aggregations/mv_deputes_score_valeurs.sql",
    scoreThemes: "score/aggregations/agg_deputes_score_themes.sql",
    score: "score/aggregations/agg_deputes_score.sql",
    remunerationJour: "remuneration/aggregations/mv_deputes_remuneration_jour.sql",
    remunerationMensuelle: "remuneration/aggregations/agg_deputes_remuneration_mensuelle.sql",
    questionsDepute: "questions/aggregations/agg_deputes_questions.sql",
    questionsAssemblee: "questions/aggregations/agg_assemblee_questions.sql",
    questionsThemes: "questions/aggregations/agg_assemblee_questions_themes.sql",
    questionsGroupes: "questions/aggregations/agg_groupes_questions.sql",
    questionsReponses: "questions/aggregations/agg_assemblee_questions_reponses.sql",
    questionsMinisteres: "questions/aggregations/agg_assemblee_questions_ministeres.sql",
    debats: "debats/aggregations/agg_debats.sql",
    debatsOrateurs: "debats/aggregations/agg_debats_orateurs.sql",
    debatsCamps: "debats/aggregations/agg_debats_camps.sql",
    calendrier: "calendar/aggregations/agg_activity_calendar_mv.sql",
    niveauxCalendrier: "src/domains/deputes/mappers/depute-activity.mapper.ts",
    hemicycle: "src/domains/scrutins/scrutin-hemicycle.ts",
    siegesScrutin: "src/infrastructure/scrutins/repositories/prisma-scrutin-detail.repository.ts",
} as const;

export type CalculSqlFile = (typeof CALCUL_SQL)[keyof typeof CALCUL_SQL];

export const estFichierDeLApi = (fichier: CalculSqlFile) => fichier.endsWith(".ts");

export const estCalculSql = (fichier: string): fichier is CalculSqlFile =>
    (Object.values(CALCUL_SQL) as string[]).includes(fichier);
