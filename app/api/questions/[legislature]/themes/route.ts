import { createReadRoute, invalidParam } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { TYPES_QUESTION } from "@/app/domains/questions/question-type";
import { getThemesParTypeUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

/** GET /api/questions/[legislature]/themes?type= — thèmes d'un type de question. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }, req: Request) => {
        const legislature = parseLegislature(params.legislature);
        if (isErr(legislature)) return legislature;
        const type = TYPES_QUESTION.find((t) => t === new URL(req.url).searchParams.get("type"));
        return type ? ok({ legislature: legislature.data, type }) : invalidParam("Type de question absent ou inconnu");
    },
    run: ({ legislature, type }) => getThemesParTypeUseCase(prismaQuestionsListeRepository, legislature, type),
    cacheKey: ({ legislature, type }) => ["questions-themes-type", legislature, type],
});
