import type { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";

export interface ISearchLexiconRepository {
    /** Tous les groupes et députés connus de la recherche. */
    getLexicon(): Promise<LexiconEntity>;
}
