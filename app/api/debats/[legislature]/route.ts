import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { parseDebatsFilters } from "@/app/domains/debats/filters/debats.filters";
import { getDebatsUseCase } from "@/app/domains/debats/use-cases/get-debats.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/debats/[legislature]?q=&genre=&mois=&groupe=&depute=&page= — débats en séance publique. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }, req: Request) => {
        const legislature = parseLegislature(params.legislature);
        if (isErr(legislature)) return legislature;
        const search = new URL(req.url).searchParams;
        return ok(parseDebatsFilters(legislature.data, {
            q: search.get("q"), genre: search.get("genre"), mois: search.get("mois"),
            groupe: search.get("groupe"), depute: search.get("depute"), page: search.get("page"),
        }));
    },
    run: (filters) => getDebatsUseCase(prismaDebatsRepository, filters),
    cacheKey: (filters) => ["debats", JSON.stringify(filters)],
});
