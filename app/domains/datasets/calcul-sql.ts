/**
 * Fichiers de calcul de `deputydex-data` (chemin sous `src/sql/scripts`) que le
 * site affiche. Liste fermée : on ne lit aucun autre fichier.
 */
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
} as const;

export type CalculSqlFile = (typeof CALCUL_SQL)[keyof typeof CALCUL_SQL];

export const estCalculSql = (fichier: string): fichier is CalculSqlFile =>
    (Object.values(CALCUL_SQL) as string[]).includes(fichier);
