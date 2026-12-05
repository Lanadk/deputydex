import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getAssembleeRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/legislatures/[legislature]/remuneration — rémunération estimée de l'ensemble des députés et retenues par session. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getAssembleeRemunerationUseCase(prismaRemunerationRepository, legislature),
    cacheKey: ({ legislature }) => ["assemblee-remuneration", legislature],
    messages: { NOT_FOUND: "Pas de donnée de rémunération pour cette législature" },
});
