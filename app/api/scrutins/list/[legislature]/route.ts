import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getScrutinsListUseCase } from "@/app/domains/scrutins/use-cases/get-scrutins-list.use-case";
import { parseScrutinListFilters } from "@/app/domains/scrutins/filters/scrutin-list.filters";
import { prismaScrutinListRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-list.repository";

/**
 * GET /api/scrutins/list/[legislature]?portee=&q=&resultat=&type=&objet=&page=&pageSize=
 * Filtrage et pagination côté serveur (voir `parseScrutinListFilters`).
 */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }, req: Request) => {
        const legislature = parseLegislature(params.legislature);
        if (isErr(legislature)) return legislature;
        const search = new URL(req.url).searchParams;
        return ok(parseScrutinListFilters(legislature.data, {
            portee: search.get("portee"),
            q: search.get("q"),
            resultat: search.get("resultat"),
            type: search.get("type"),
            objet: search.get("objet"),
            page: search.get("page"),
            pageSize: search.get("pageSize"),
        }));
    },
    run: (filters) => getScrutinsListUseCase(prismaScrutinListRepository, filters),
    cacheKey: (filters) => ["scrutins-list", JSON.stringify(filters)],
});
