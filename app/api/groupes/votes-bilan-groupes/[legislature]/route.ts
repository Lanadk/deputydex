import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesVotesBilanUseCase } from "@/app/domains/groupes/use-cases/get-groupe-votes-bilan.use-case";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

/** GET /api/groupes/votes-bilan-groupes/[legislature] — bilan des votes de chaque groupe politique, de la gauche vers la droite. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getGroupesVotesBilanUseCase(prismaGroupeVotesBilanRepository, legislature),
    cacheKey: ({ legislature }) => ["groupes-votes-bilan", legislature],
});
