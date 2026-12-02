/**
 * Lignes des vues de rémunération ESTIMÉE (domaine remuneration de
 * deputydex-data). Montants bruts en euros ; « mensuel » = montant d'un mois
 * complet au dernier jour de mandat ; « moyen » = cumul ÷ mois de mandat.
 */

/** `agg_deputes_remuneration`, libellés des fonctions résolus par le repository. */
export type DeputeRemunerationEntity = {
    depute_uid: string;
    legislature: number;
    premier_jour: Date;
    dernier_jour: Date;
    en_mandat: boolean;
    mois_mandat: number;
    indemnite_parlementaire_total: number;
    indemnites_speciales_total: number;
    retenues_total: number;
    brut_total: number;
    brut_mensuel_moyen: number;
    brut_annuel_moyen: number;
    indemnite_base_mensuelle: number;
    indemnite_residence_mensuelle: number;
    indemnite_fonction_mensuelle: number;
    indemnites_speciales_mensuelles: number;
    retenue_mensuelle: number;
    brut_mensuel: number;
    fonctions_actuelles: string[];
    fonctions_exercees: string[];
    sessions_avec_retenue: number;
};

/** `agg_deputes_remuneration_mensuelle`. */
export type DeputeRemunerationMoisEntity = {
    mois: Date;
    jours_mandat: number;
    jours_mois: number;
    indemnites_speciales: number;
    retenue_scrutins: number;
    brut: number;
};

/** `agg_deputes_remuneration_sessions`. */
export type DeputeRemunerationSessionEntity = {
    session_libelle: string;
    session_en_cours: boolean;
    jours_mandat: number;
    scrutins_solennels: number;
    non_votes_statutaires: number;
    participations: number;
    taux_participation: number | null;
    fraction_retenue: number;
    retenue_scrutins: number;
};

export type DeputeRemunerationDetailEntity = {
    synthese: DeputeRemunerationEntity;
    mois: DeputeRemunerationMoisEntity[];
    sessions: DeputeRemunerationSessionEntity[];
};

/** Un député dans les listes (hémicycle, classements) : synthèse + identité (`agg_deputes_cards`). */
export type DeputeRemunerationLigneEntity = {
    depute_uid: string;
    depute_full_name: string | null;
    depute_groupe_code: string | null;
    brut_mensuel_moyen: number;
    brut_mensuel: number;
    mois_mandat: number;
    indemnites_speciales_total: number;
    retenues_total: number;
    indemnites_speciales_mensuelles: number;
    fonctions_actuelles: string[];
    en_mandat: boolean;
};

/** `agg_groupes_remuneration`. */
export type GroupeRemunerationEntity = {
    groupe_code: string;
    groupe_label: string | null;
    nb_deputes: number;
    brut_mensuel_moyen: number;
    indemnites_speciales_mensuelles_moyennes: number;
    retenue_mensuelle_moyenne: number;
    nb_deputes_avec_retenue: number;
    brut_total: number;
    retenues_total: number;
};

/** `agg_assemblee_remuneration`. */
export type AssembleeRemunerationEntity = {
    legislature: number;
    nb_deputes: number;
    brut_total: number;
    indemnites_speciales_total: number;
    retenues_total: number;
    brut_mensuel_moyen: number;
    retenue_mensuelle_moyenne: number;
    brut_mensuel_min: number;
    brut_mensuel_median: number;
    brut_mensuel_max: number;
    nb_deputes_avec_retenue: number;
    nb_deputes_avec_fonction: number;
};

/** `agg_assemblee_remuneration_sessions`. */
export type AssembleeRemunerationSessionEntity = {
    session_libelle: string;
    session_en_cours: boolean;
    scrutins_solennels: number;
    nb_deputes: number;
    nb_deputes_retenue_tiers: number;
    nb_deputes_retenue_deux_tiers: number;
    taux_participation_moyen: number | null;
    retenues_total: number;
};

/** Un député sur une session terminée (`agg_deputes_remuneration_sessions`) : sa participation aux votes solennels. */
export type DeputeParticipationSessionEntity = {
    depute_uid: string;
    depute_full_name: string | null;
    depute_groupe_code: string | null;
    session_libelle: string;
    /** Votes solennels qu'il pouvait voter (hors non-votes statutaires). */
    votes: number;
    participations: number;
};

/** `agg_assemblee_remuneration_seuil` : députés × sessions par écart au seuil des 2/3, en votes (-6 = « ou moins », +6 = « ou plus »). */
export type AssembleeRemunerationSeuilEntity = {
    ecart: number;
    nb_cas: number;
    nb_cas_legislature: number;
};

export type AssembleeRemunerationDetailEntity = {
    synthese: AssembleeRemunerationEntity;
    sessions: AssembleeRemunerationSessionEntity[];
    seuil: AssembleeRemunerationSeuilEntity[];
};

/**
 * `agg_assemblee_remuneration_simulation` : la retenue de l'art. 159 si elle
 * s'appliquait à tous les scrutins publics, à côté de la règle réelle (votes
 * solennels). Cas : sessions terminées d'au moins 10 votes solennels ;
 * députés et montants : toute la législature.
 */
export type AssembleeRemunerationSimulationEntity = {
    legislature: number;
    nb_cas: number;
    nb_cas_retenue: number;
    nb_cas_retenue_deux_tiers: number;
    nb_cas_retenue_simulee: number;
    nb_cas_retenue_deux_tiers_simulee: number;
    taux_solennels_moyen: number | null;
    taux_participation_moyen: number | null;
    nb_deputes_avec_retenue: number;
    nb_deputes_avec_retenue_simulee: number;
    retenues_total: number;
    retenues_simulees_total: number;
};

/** Un député sur une session du périmètre « cas » (`agg_deputes_remuneration_simulation`). */
export type DeputeSimulationSessionEntity = {
    depute_uid: string;
    depute_full_name: string | null;
    depute_groupe_code: string | null;
    session_libelle: string;
    /** Votes solennels qu'il pouvait voter (hors non-votes statutaires). */
    votes_solennels: number;
    participations_solennels: number;
    /** Scrutins publics (tous) qu'il pouvait voter. */
    votes: number;
    participations: number;
    fraction_retenue: number;
    fraction_retenue_simulee: number;
};

export type RemunerationSimulationDetailEntity = {
    synthese: AssembleeRemunerationSimulationEntity;
    points: DeputeSimulationSessionEntity[];
};
