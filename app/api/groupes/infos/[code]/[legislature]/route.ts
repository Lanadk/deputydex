import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeInfosUseCase} from "@/app/domains/groupes/use-cases/get-groupe-infos.use-case";
import {prismaGroupeInfosRepository} from "@/app/infrastructure/groupes/repositories/prisma-groupe-infos.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeInfosUseCase(prismaGroupeInfosRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-infos", code, legislature],
    messages: { NOT_FOUND: "Groupe introuvable" },
});
