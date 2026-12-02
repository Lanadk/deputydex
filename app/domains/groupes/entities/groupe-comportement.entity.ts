export type GroupeParticipationLegislatureRow = {
    mois: Date;
    taux_participation_moyen_deputes: number | null;
}

export type GroupeComportementEntity = {
    participationLegislature: GroupeParticipationLegislatureRow[];
}