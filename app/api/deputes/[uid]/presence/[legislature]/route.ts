import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputePresenceBilanUseCase } from "@/app/domains/presence/use-cases/get-depute-presence-bilan.use-case";
import { prismaPresenceStatsRepository } from "@/app/infrastructure/presence/repositories/prisma-presence-stats.repository";

/** GET /api/deputes/[uid]/presence/[legislature] — jours attendus, jours présents et taux du député. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputePresenceBilanUseCase(prismaPresenceStatsRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-presence-bilan", uid, legislature],
    messages: { NOT_FOUND: "Aucune présence mesurée pour ce député sur cette législature" },
});
