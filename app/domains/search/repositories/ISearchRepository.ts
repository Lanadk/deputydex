import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";

export interface ISearchRepository {
    /**
     * Une page de résultats, dans l'ordre demandé. `authorCounts` n'est rempli
     * que si `criteria.countAuthors`, du plus présent au moins présent.
     */
    search(criteria: SearchCriteria): Promise<{
        hits: SearchHitEntity[];
        total: number;
        authorCounts: { uid: string; count: number }[];
    }>;
}
