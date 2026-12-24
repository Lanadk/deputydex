import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeQuestionsListeUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

/** GET /api/deputes/[uid]/questions/[legislature]/liste — toutes les questions d'un député. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeQuestionsListeUseCase(prismaQuestionsListeRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-questions-liste", uid, legislature],
});
