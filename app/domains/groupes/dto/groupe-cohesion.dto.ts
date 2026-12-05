export type GroupeCohesionDTO = {
    evolutionCohesionLegislature: {
        key: string;
        value: number;
    }[]
    tauxCohesionLegislature: number | null;
    nbScrutinsCouverts: number | null;
    tauxParticipationLegislature: number | null;
    tauxProximiteGouvernement: number | null;
}