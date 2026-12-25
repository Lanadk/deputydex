import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { ok } from "@/app/_shared/result-pattern/result";
import { getDeputeBadgesUseCase } from "@/app/domains/deputes/use-cases/get-depute-badges.use-case";
import { prismaDeputeBadgesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-badges.repository";

/** GET /api/deputes/[uid]/badges — badges du député, obtenus ou non. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string }) => ok(params),
    run: ({ uid }) => getDeputeBadgesUseCase(prismaDeputeBadgesRepository, uid),
    cacheKey: ({ uid }) => ["depute-badges-v2", uid],
});
