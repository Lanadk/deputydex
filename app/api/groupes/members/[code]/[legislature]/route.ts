import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import {getGroupeMembersUseCase} from "@/app/domains/groupes/use-cases/get-groupe-members.use-case";
import {
    prismaGroupeMembersRepository
} from "@/app/infrastructure/groupes/repositories/prisma-groupe-members.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeMembersUseCase(prismaGroupeMembersRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-members", code, legislature],
});
