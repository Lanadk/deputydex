import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { parseQuestionsListeFilters } from "@/app/domains/questions/filters/questions-liste.filters";
import { getQuestionsListeUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

/** GET /api/questions/[legislature]/liste?q=&type=&theme=&groupe=&reponse=&page= — questions des députés. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }, req: Request) => {
        const legislature = parseLegislature(params.legislature);
        if (isErr(legislature)) return legislature;
        const search = new URL(req.url).searchParams;
        return ok(parseQuestionsListeFilters(legislature.data, {
            q: search.get("q"),
            type: search.get("type"),
            theme: search.get("theme"),
            groupe: search.get("groupe"),
            reponse: search.get("reponse"),
            page: search.get("page"),
        }));
    },
    run: (filters) => getQuestionsListeUseCase(prismaQuestionsListeRepository, filters),
    cacheKey: (filters) => ["questions-liste", JSON.stringify(filters)],
});
