import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getGroupeLegislaturesUseCase } from "@/app/domains/groupes/use-cases/get-groupe-legislatures.use-case";
import { prismaGroupeLegislaturesRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-legislatures.repository";

export const GET = createReadRoute({
    parseParams: (params: { code: string }) => ok(params),
    run: ({ code }) => getGroupeLegislaturesUseCase(prismaGroupeLegislaturesRepository, code),
    cacheKey: ({ code }) => ["groupe-legislatures", code],
});
