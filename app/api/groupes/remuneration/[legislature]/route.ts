import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/groupes/remuneration/[legislature] — rémunération estimée par groupe politique, du mieux au moins bien payé. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getGroupesRemunerationUseCase(prismaRemunerationRepository, legislature),
    cacheKey: ({ legislature }) => ["groupes-remuneration", legislature],
});
