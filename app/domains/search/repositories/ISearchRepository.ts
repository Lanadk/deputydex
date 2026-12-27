import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria, SearchKind, SearchFacet } from "@/app/domains/search/filters/search.filters";

export type FacetCounts = Partial<Record<SearchFacet, { value: string; count: number }[]>>;

export type SearchSection = { kind: SearchKind; hits: SearchHitEntity[]; total: number };

export interface ISearchRepository {
    /**
     * Qui figure parmi ces résultats (auteur, ou votant d'un scrutin), et combien de fois.
     * `shared` : qui accompagne le député des critères, orateurs d'une même discussion compris.
     */
    countPeople(criteria: SearchCriteria, shared: boolean): Promise<{ value: string; count: number }[]>;
    /** Les premiers résultats de chaque contenu, et combien chacun en compte. */
    overview(criteria: SearchCriteria, size: number): Promise<{ sections: SearchSection[]; facets: FacetCounts }>;
    /** `null` : aucun dossier de ce numéro dans l'index. */
    getDossierTitle(uid: string): Promise<string | null>;
    /**
     * Une page de résultats, dans l'ordre demandé. `facets` compte les résultats
     * pour chaque dimension de `criteria.facets`, du plus présent au moins présent.
     */
    search(criteria: SearchCriteria): Promise<{
        hits: SearchHitEntity[];
        total: number;
        facets: FacetCounts;
    }>;
}
