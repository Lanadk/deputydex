import type { TypeQuestion } from "@/app/domains/questions/question-type";

/** Un morceau de texte, trouvé par la recherche ou non. */
export interface TextSegmentDTO {
    text: string;
    match: boolean;
}

export interface SearchHitDTO {
    id: string;
    type: "question";
    title: TextSegmentDTO[];
    excerpt: TextSegmentDTO[];
    category: TypeQuestion | null;
    author: string | null;
    groupCode: string | null;
    legislature: number | null;
    /** AAAA-MM-JJ */
    date: string | null;
    answered: boolean;
    url: string;
}
