import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/deputes/remuneration/[legislature] — rémunération estimée de tous les députés, du mieux au moins bien payé. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesRemunerationUseCase(prismaRemunerationRepository, legislature),
    cacheKey: ({ legislature }) => ["deputes-remuneration", legislature],
});
