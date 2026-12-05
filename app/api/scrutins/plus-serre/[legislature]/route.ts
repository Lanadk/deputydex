import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getScrutinPlusSerreUseCase } from "@/app/domains/scrutins/use-cases/get-scrutin-plus-serre.use-case";
import { prismaScrutinsPeriodeRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutins-periode.repository";

/** GET /api/scrutins/plus-serre/[legislature] — le scrutin le plus serré du mois. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getScrutinPlusSerreUseCase(prismaScrutinsPeriodeRepository, legislature),
    cacheKey: ({ legislature }) => ["scrutin-plus-serre", legislature],
});
