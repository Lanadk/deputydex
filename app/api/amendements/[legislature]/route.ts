import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getAmendementsUseCase } from "@/app/domains/amendements/use-cases/get-amendements.use-case";
import { prismaAmendementsRepository } from "@/app/infrastructure/amendements/repositories/prisma-amendements.repository";

/** GET /api/amendements/[legislature] — issues, groupes, députés, dossiers et co-signatures. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getAmendementsUseCase(prismaAmendementsRepository, legislature),
    cacheKey: ({ legislature }) => ["amendements", legislature],
});
