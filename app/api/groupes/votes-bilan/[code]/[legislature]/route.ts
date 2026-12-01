import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getGroupeVotesBilanUseCase } from "@/app/domains/groupes/use-cases/get-groupe-votes-bilan.use-case";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

/** GET /api/groupes/votes-bilan/[code]/[legislature] — bilan des votes d'un groupe (nombres par position, scrutins participés). */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ code: string; legislature: string }> }
): Promise<Response> {
    const { code, legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getGroupeVotesBilanUseCase(prismaGroupeVotesBilanRepository, code, parsed.data),
        ["groupe-votes-bilan", code, legislature]
    );

    return resultToResponse(result, { NOT_FOUND: "Aucun vote pour ce groupe sur cette législature" });
}
