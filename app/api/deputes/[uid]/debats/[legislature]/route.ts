import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeDebatsUseCase } from "@/app/domains/debats/use-cases/get-depute-debats.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/deputes/[uid]/debats/[legislature] — débats où un député a pris la parole. */
export const GET = createReadRoute({
    parseParams: (params: { uid: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ uid, legislature }) => getDeputeDebatsUseCase(prismaDebatsRepository, uid, legislature),
    cacheKey: ({ uid, legislature }) => ["depute-debats", uid, legislature],
});
