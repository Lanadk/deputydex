import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";

export const GET = createStaticReadRoute({
    run: () => getCurrentLegislatureUseCase(prismaLegislaturesRepository),
    cacheKey: () => ["legislature-current"],
    messages: { NOT_FOUND: "Aucune législature en cours" },
});
