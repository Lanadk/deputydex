import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeAmendementStatsUseCase } from "@/app/domains/deputes/use-cases/get-depute-amendement-stats.use-case";
import { prismaDeputeAmendementStatsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-amendement-stats.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeAmendementStatsUseCase(prismaDeputeAmendementStatsRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-amendement-stats", uid, legislature],
    messages: { NOT_FOUND: "Aucune donnée d'amendement" },
});
