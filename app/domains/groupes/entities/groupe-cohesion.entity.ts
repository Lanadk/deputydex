/**
 * Deux mesures de la cohésion, échelle 0-1, sources `agg_groupes_stats_cohesion_*` :
 * - `taux_alignement` : part des votes du groupe qui suivent sa position majoritaire
 *   (mesure mise en avant) ;
 * - `taux_cohesion` : indice de Hix (Agreement Index), 1 = unanimité, 0 = groupe
 *   partagé en trois tiers égaux.
 */
export type EvolutionCohesionLegislatureRow = {
    mois: Date;
    taux_alignement: number | null;
}

export type CohesionLegislatureRow = {
    nb_scrutins_couverts: number;
    taux_alignement: number | null;
    taux_cohesion: number | null;
}

export type CouvertureScrutinsRow = {
    nb_scrutins_couverts: number;
    nb_scrutins_legislature: number;
    taux_couverture_scrutins: number | null;
}

export type ParticipationLegislatureRow = {
    taux_participation_legislature: number | null;
}

export type ProximiteGouvernementRow = {
    taux_proximite: number | null;
}

export type GroupeCohesionEntity = {
    evolutionCohesionLegislature: EvolutionCohesionLegislatureRow[]
    cohesionLegislature: CohesionLegislatureRow | null
    couvertureScrutins: CouvertureScrutinsRow | null
    participationLegislature: ParticipationLegislatureRow | null
    proximiteGouvernement: ProximiteGouvernementRow | null
}