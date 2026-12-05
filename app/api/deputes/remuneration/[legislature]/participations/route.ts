import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getParticipationsSessionsUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/deputes/remuneration/[legislature]/participations — participation de chaque député aux votes solennels, session par session, par rapport au seuil des 2/3. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getParticipationsSessionsUseCase(prismaRemunerationRepository, legislature),
    cacheKey: ({ legislature }) => ["deputes-participations-solennelles", legislature],
});
