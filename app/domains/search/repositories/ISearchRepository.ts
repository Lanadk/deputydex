import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { SearchFilters } from "@/app/domains/search/filters/search.filters";

export interface ISearchRepository {
    /** Une page de résultats, du plus pertinent au moins pertinent. */
    search(filters: SearchFilters): Promise<{ hits: SearchHitEntity[]; total: number }>;
}
