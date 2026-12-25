import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { PERIMETRE_LEGISLATURE } from "@/app/domains/debats/prises-de-parole-perimetre";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/debats/[legislature]/prises-de-parole — mots, prises de parole et temps de parole de la législature. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getPrisesDeParoleUseCase(prismaDebatsRepository, legislature, PERIMETRE_LEGISLATURE),
    cacheKey: ({ legislature }) => ["debats-prises-de-parole", legislature],
});
