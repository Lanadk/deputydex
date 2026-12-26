export type LegislaturePariteMensuelleDTO = {
    /** Vrai pour une législature terminée : le dernier point est celui de sa fin, pas d'aujourd'hui. */
    isOver: boolean;
    /** Part moyenne des femmes sur la législature, en %, chaque député au prorata du temps passé. */
    averagePercent: number;
    /** Part des femmes (%) au premier jour, à chaque 1er du mois et au dernier jour. */
    points: { date: string; percent: number }[];
};
