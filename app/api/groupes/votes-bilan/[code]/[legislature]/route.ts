import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getGroupeVotesBilanUseCase } from "@/app/domains/groupes/use-cases/get-groupe-votes-bilan.use-case";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

/** GET /api/groupes/votes-bilan/[code]/[legislature] — bilan des votes d'un groupe (nombres par position, scrutins participés). */
export const GET = createReadRoute({
    parseParams: (params: { code: string; legislature: string }) => parseLegislatureParams(params),
    run: ({ code, legislature }) => getGroupeVotesBilanUseCase(prismaGroupeVotesBilanRepository, code, legislature),
    cacheKey: ({ code, legislature }) => ["groupe-votes-bilan", code, legislature],
    messages: { NOT_FOUND: "Aucun vote pour ce groupe sur cette législature" },
});
