import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getScrutinVotesUseCase } from "@/app/domains/scrutins/use-cases/get-scrutin-votes.use-case";
import { prismaScrutinDetailRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-detail.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string }) => ok(params),
    run: ({ uid }) => getScrutinVotesUseCase(prismaScrutinDetailRepository, uid),
    cacheKey: ({ uid }) => ["scrutin-votes", uid],
});
