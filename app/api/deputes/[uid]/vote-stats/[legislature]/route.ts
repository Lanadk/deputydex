import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeVoteStatsUseCase } from "@/app/domains/deputes/use-cases/get-depute-vote-stats.use-case";
import { prismaDeputeVoteStatsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-vote-stats.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeVoteStatsUseCase(prismaDeputeVoteStatsRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-vote-stats", uid, legislature],
    messages: { NOT_FOUND: "Aucune donnée de vote" },
});
