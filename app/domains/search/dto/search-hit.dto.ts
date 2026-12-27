import type { SearchKind } from "@/app/domains/search/filters/search.filters";

export interface TextSegmentDTO {
    text: string;
    match: boolean;
}

export interface SearchHitDTO {
    id: string;
    kind: SearchKind;
    title: TextSegmentDTO[];
    excerpt: TextSegmentDTO[];
    /** Type, résultat ou sort, prêt à afficher. */
    badge: string | null;
    author: string | null;
    groupCode: string | null;
    legislature: number | null;
    /** `AAAA-MM-JJ`. */
    date: string | null;
    /** Précisions propres au contenu : réponse, nombre de dépôts, voix. */
    details: string[];
    url: string | null;
}
