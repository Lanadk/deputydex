import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getDeputeMandatsUseCase } from "@/app/domains/deputes/use-cases/get-depute-mandats.use-case";
import { prismaDeputeMandatsRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-mandats.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string }) => ok(params),
    run: ({ uid }) => getDeputeMandatsUseCase(prismaDeputeMandatsRepository, uid),
    cacheKey: ({ uid }) => ["depute-mandats", uid],
});
