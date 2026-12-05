import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/deputes/[uid]/remuneration/[legislature] — rémunération brute estimée d'un député. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeRemunerationUseCase(prismaRemunerationRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-remuneration", uid, legislature],
    messages: { NOT_FOUND: "Pas de mandat pour ce député sur cette législature" },
});
