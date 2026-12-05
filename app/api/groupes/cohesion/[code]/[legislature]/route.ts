import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeCohesionUseCase} from "@/app/domains/groupes/use-cases/get-groupe-cohesion.use-case";
import {
    prismaGroupeCohesionRepository
} from "@/app/infrastructure/groupes/repositories/prisma-groupe-cohesion.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeCohesionUseCase(prismaGroupeCohesionRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-cohesion", code, legislature],
});
