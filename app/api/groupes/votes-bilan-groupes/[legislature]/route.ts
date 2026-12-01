import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesVotesBilanUseCase } from "@/app/domains/groupes/use-cases/get-groupe-votes-bilan.use-case";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

/** GET /api/groupes/votes-bilan-groupes/[legislature] — bilan des votes de chaque groupe politique, de la gauche vers la droite. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ legislature: string }> }
): Promise<Response> {
    const { legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getGroupesVotesBilanUseCase(prismaGroupeVotesBilanRepository, parsed.data),
        ["groupes-votes-bilan", legislature]
    );

    return resultToResponse(result);
}
