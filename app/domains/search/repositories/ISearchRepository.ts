import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria, SearchFacet } from "@/app/domains/search/filters/search.filters";

export type FacetCounts = Partial<Record<SearchFacet, { value: string; count: number }[]>>;

export interface ISearchRepository {
    /** 
ull : aucun dossier de ce numéro dans l'index. */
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
