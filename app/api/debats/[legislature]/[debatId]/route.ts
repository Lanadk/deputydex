import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getParolesUseCase } from "@/app/domains/debats/use-cases/get-paroles.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/debats/[legislature]/[debatId] — prises de parole d'un débat. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string; debatId: string }) => parseLegislatureParams(params),
    run: ({ legislature, debatId }) => getParolesUseCase(prismaDebatsRepository, legislature, debatId),
    cacheKey: ({ legislature, debatId }) => ["debat-paroles", legislature, debatId],
    messages: { NOT_FOUND: "Débat introuvable" },
});
