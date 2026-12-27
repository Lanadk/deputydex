import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getLegislaturePariteMensuelleUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-parite-mensuelle.use-case";
import { prismaLegislaturePariteRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-parite.repository";

/** GET /api/legislatures/[legislature]/parite — part des femmes au fil de la législature. */
export const GET = createReadRoute({
    parseParams: parseLegislatureParams,
    run: ({ legislature }) => getLegislaturePariteMensuelleUseCase(prismaLegislaturePariteRepository, legislature),
    cacheKey: ({ legislature }) => ["legislature-parite", legislature],
    messages: ({ legislature }) => ({ NOT_FOUND: `Aucune donnée de parité pour la législature ${legislature}` }),
});
