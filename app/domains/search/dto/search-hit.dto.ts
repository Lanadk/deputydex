import type { VotePosition } from "@/app/domains/search/entities/search-hit.entity";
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
    /** Scrutins seulement. */
    votes: { for: number; against: number } | null;
    /** « A voté pour » : le vote du député cherché, puis celui du second. */
    positions: { value: VotePosition; label: string }[];
    /** Couleur du résultat d'un scrutin. */
    tone: "success" | "danger" | null;
    url: string | null;
}
