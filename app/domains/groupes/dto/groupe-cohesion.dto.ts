export type GroupeCohesionDTO = {
    /** Part des votes alignés, mois par mois, en % (1 décimale). */
    evolutionCohesionLegislature: {
        key: string;
        value: number;
    }[]
    /** Part des votes du groupe qui suivent sa position majoritaire, en % entier — la mesure mise en avant. */
    tauxAlignementLegislature: number | null;
    /** Indice de cohésion de Hix, sur 100 (100 = unanimité, 0 = groupe partagé en trois tiers égaux). */
    indiceHixLegislature: number | null;
    nbScrutinsCouverts: number | null;
    tauxParticipationLegislature: number | null;
    tauxProximiteGouvernement: number | null;
}