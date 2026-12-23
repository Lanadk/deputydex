import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getParolesUseCase } from "@/app/domains/debats/use-cases/get-paroles.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/deputes/[uid]/debats/[legislature]/[debatId] — prises de parole d'un député dans un débat. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string; debatId: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature, debatId }) => getParolesUseCase(prismaDebatsRepository, legislature, debatId, uid),
    cacheKey: ({ uid, legislature, debatId }) => ["depute-debat-paroles", uid, legislature, debatId],
    messages: { NOT_FOUND: "Débat introuvable" },
});
