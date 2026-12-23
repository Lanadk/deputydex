import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getQuestionsUseCase } from "@/app/domains/questions/use-cases/get-questions.use-case";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";

/** GET /api/questions/[legislature] — questions posées au Gouvernement : volumes, thèmes, députés. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getQuestionsUseCase(prismaQuestionsRepository, legislature),
    cacheKey: ({ legislature }) => ["questions", legislature],
});
