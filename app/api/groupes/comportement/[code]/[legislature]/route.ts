import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeComportementUseCase} from "@/app/domains/groupes/use-cases/get-groupe-comportement.use-case";
import prismaGroupeComportementRepository
    from "@/app/infrastructure/groupes/repositories/prisma-groupe-comportement.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeComportementUseCase(prismaGroupeComportementRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-comportement", code, legislature],
});
