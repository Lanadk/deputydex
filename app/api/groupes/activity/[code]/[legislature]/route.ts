import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeActivityUseCase} from "@/app/domains/groupes/use-cases/get-groupe-activity.use-case";
import {
    prismaGroupeActivityRepository
} from "@/app/infrastructure/groupes/repositories/prisma-groupe-activity.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeActivityUseCase(prismaGroupeActivityRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-activity", code, legislature],
});
