import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesListUseCase } from "@/app/domains/deputes/use-cases/get-deputes-list.use-case";
import { prismaDeputeListRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-list.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesListUseCase(prismaDeputeListRepository, legislature),
    cacheKey: ({ legislature }) => ["depute-list", legislature],
});
