import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";

export const GET = createStaticReadRoute({
    run: () => getAllLegislaturesUseCase(prismaLegislaturesRepository),
    cacheKey: () => ["legislatures-all"],
});
