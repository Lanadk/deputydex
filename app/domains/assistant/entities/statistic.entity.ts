import type { PerimetreLegislature } from "@/app/_shared/statistics/perimetre-legislature";

/** Une statistique du site, telle que l'assistant la choisit. */
export interface StatisticEntity {
    id: string;
    title: string;
    description?: string;
    /** Comment elle est calculée. */
    methodology: string;
    unit?: string;
    /** Porte sur un député ou un groupe précis ; absent : sur tous. */
    subject?: "deputes" | "groupes";
    /** Accepte toutes les législatures à la fois. */
    allLegislatures: boolean;
    /** Couvre toujours toutes les législatures, même quand une seule est demandée. */
    everyLegislature?: boolean;
    /** Se décline par thème du score d'activité. */
    themed?: boolean;
    /** La section de la fiche du sujet où le lire. */
    section?: string;
    /** Page du site où retrouver le chiffre. */
    url: string;
}

export interface StatisticQuery {
    legislature?: PerimetreLegislature;
    subjectId?: string;
    theme?: string;
}
