import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeQuestionsUseCase } from "@/app/domains/questions/use-cases/get-depute-questions.use-case";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";

/** GET /api/deputes/[uid]/questions/[legislature] — questions d'un député : volumes, thèmes, rang. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeQuestionsUseCase(prismaQuestionsRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-questions", uid, legislature],
});
