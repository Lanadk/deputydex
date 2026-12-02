export type EvolutionCohesionLegislatureRow = {
    mois: Date;
    taux_cohesion: number | null;
}

export type CohesionLegislatureRow = {
    nb_scrutins_couverts: number;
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