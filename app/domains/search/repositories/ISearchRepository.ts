import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";

export interface ISearchRepository {
    /** Une page de résultats, dans l'ordre demandé. */
    search(criteria: SearchCriteria): Promise<{ hits: SearchHitEntity[]; total: number }>;
}
