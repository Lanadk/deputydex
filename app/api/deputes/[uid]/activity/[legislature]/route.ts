import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeActivityUseCase } from "@/app/domains/deputes/use-cases/get-depute-activity.use-case";
import { prismaDeputeActivityRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-activity.repository";

export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeActivityUseCase(prismaDeputeActivityRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-activity", uid, legislature],
});
