import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesTendancesUseCase } from "@/app/domains/deputes/use-cases/get-deputes-tendances.use-case";
import { prismaDeputesTendancesRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-tendances.repository";

/** GET /api/deputes/tendances/[legislature] — « ce mois-ci » : assidu, rebelle, amendements. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesTendancesUseCase(prismaDeputesTendancesRepository, legislature),
    cacheKey: ({ legislature }) => ["deputes-tendances", legislature],
});
