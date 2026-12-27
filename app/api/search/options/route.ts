import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getSearchOptionsUseCase } from "@/app/domains/search/use-cases/get-search-options.use-case";
import { meilisearchSearchLexiconRepository } from "@/app/infrastructure/search/repositories/meilisearch-search-lexicon.repository";

/** GET /api/search/options — groupes et députés proposés par les filtres de la recherche. */
export const GET = createStaticReadRoute({
    run: () => getSearchOptionsUseCase(meilisearchSearchLexiconRepository),
    cacheKey: () => ["search-options"],
});
