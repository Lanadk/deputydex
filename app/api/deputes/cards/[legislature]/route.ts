import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesCardsUseCase } from "@/app/domains/deputes/use-cases/get-deputes-cards.use-case";
import { prismaDeputesCardsRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-cards.repository";

export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesCardsUseCase(prismaDeputesCardsRepository, legislature),
    cacheKey: ({ legislature }) => ["depute-cards", legislature],
});
