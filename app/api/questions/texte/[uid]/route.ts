import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getQuestionTexteUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

/** GET /api/questions/texte/[uid] — texte d'une question et de sa réponse. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string }) => ok(params),
    run: ({ uid }) => getQuestionTexteUseCase(prismaQuestionsListeRepository, uid),
    cacheKey: ({ uid }) => ["question-texte", uid],
    messages: { NOT_FOUND: "Question introuvable" },
});
