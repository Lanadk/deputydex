import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getGroupeBadgesUseCase } from "@/app/domains/groupes/use-cases/get-groupe-badges.use-case";
import { prismaGroupeBadgesRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-badges.repository";

/** GET /api/groupes/badges/[code] — badges du groupe, obtenus ou non. */
export const GET = createReadRoute({
    parseParams: (params: { code: string }) => ok(params),
    run: ({ code }) => getGroupeBadgesUseCase(prismaGroupeBadgesRepository, code),
    cacheKey: ({ code }) => ["groupe-badges-v3", code],
});
