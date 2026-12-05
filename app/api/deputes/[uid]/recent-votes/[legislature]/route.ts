import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeRecentVotesUseCase } from "@/app/domains/deputes/use-cases/get-depute-recent-votes.use-case";
import { prismaDeputeRecentVotesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-recent-votes.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeRecentVotesUseCase(prismaDeputeRecentVotesRepository, uid, legislature, 20),
    cacheKey: ({ uid, legislature }) => ["depute-recent-votes", uid, legislature],
});
