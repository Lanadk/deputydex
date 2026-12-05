import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesAgeExtremesUseCase } from "@/app/domains/deputes/use-cases/get-deputes-age-extremes.use-case";
import { prismaDeputesAgeRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-age.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesAgeExtremesUseCase(prismaDeputesAgeRepository, legislature),
    cacheKey: ({ legislature }) => ["deputes-age-extremes", legislature],
});
