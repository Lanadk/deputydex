import { createStaticReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { getLegislaturesFriseUseCase } from "@/app/domains/legislatures/use-cases/get-legislatures-frise.use-case";
import { prismaLegislatureOrganisationRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-organisation.repository";

/** GET /api/legislatures/frise — frise chronologique des législatures et des institutions en place. */
export const GET = createStaticReadRoute({
    // La frise s'arrête aujourd'hui : la date fait partie de la clé de cache.
    args: () => new Date().toISOString().slice(0, 10),
    run: (aujourdhui) => getLegislaturesFriseUseCase(prismaLegislatureOrganisationRepository, aujourdhui),
    cacheKey: (aujourdhui) => ["legislatures-frise", aujourdhui],
});
