import type { TypeQuestion } from "@/app/domains/questions/question-type";

/**
 * Un document trouvé, tel que le moteur de recherche le renvoie (schéma écrit par
 * `deputydex-search`). `title` et `excerpt` portent les marques de surlignage.
 */
export interface SearchHitEntity {
    id: string;
    type: "question";
    title: string;
    excerpt: string;
    category: TypeQuestion | null;
    author: string | null;
    groupCodes: string[];
    legislature: number | null;
    /** Secondes depuis 1970, à minuit UTC. */
    date: number | null;
    answered: boolean;
    url: string;
}
