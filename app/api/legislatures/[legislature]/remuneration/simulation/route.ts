import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getRemunerationSimulationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/legislatures/[legislature]/remuneration/simulation — retenue de l'art. 159 simulée sur tous les scrutins publics, à côté de la retenue réelle. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getRemunerationSimulationUseCase(prismaRemunerationRepository, legislature),
    cacheKey: ({ legislature }) => ["remuneration-simulation-tous-scrutins", legislature],
    messages: { NOT_FOUND: "Pas de simulation de retenue pour cette législature" },
});
