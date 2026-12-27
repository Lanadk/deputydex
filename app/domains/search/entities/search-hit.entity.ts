import type { SearchKind } from "@/app/domains/search/filters/search.filters";

export type VotePosition = "for" | "against" | "abstention";

/**
 * Un document trouvé, tel que le moteur de recherche le renvoie (schéma écrit par
 * `deputydex-search`). `title` et `excerpt` portent les marques de surlignage.
 */
export interface SearchHitEntity {
    id: string;
    kind: SearchKind;
    title: string;
    excerpt: string;
    /** Type de question, procédure d'un dossier, résultat d'un scrutin. */
    category: string | null;
    author: string | null;
    groupCodes: string[];
    legislature: number | null;
    /** Secondes depuis 1970, à minuit UTC. */
    date: number | null;
    /** Questions seulement. */
    answered: boolean | null;
    /** Sorts d'un amendement (`adopted`, `rejected`…). */
    results: string[];
    /** Nombre de dépôts d'un même amendement. */
    copies: number | null;
    votes: { for: number; against: number } | null;
    /** Le vote du député cherché, sur un scrutin. */
    position: VotePosition | null;
    /** Celui du second député. */
    companionPosition: VotePosition | null;
    url: string | null;
}
