import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeCompositionUseCase} from "@/app/domains/groupes/use-cases/get-groupe-composition.use-case";
import {
    prismaGroupeCompositionRepository
} from "@/app/infrastructure/groupes/repositories/prisma-groupe-composition.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeCompositionUseCase(prismaGroupeCompositionRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-composition", code, legislature],
    messages: { NOT_FOUND: "Groupe introuvable" },
});
