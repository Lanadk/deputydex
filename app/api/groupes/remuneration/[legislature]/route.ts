import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getGroupesRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/groupes/remuneration/[legislature] — rémunération estimée par groupe politique, du mieux au moins bien payé. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ legislature: string }> }
): Promise<Response> {
    const { legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getGroupesRemunerationUseCase(prismaRemunerationRepository, parsed.data),
        ["groupes-remuneration", legislature]
    );

    return resultToResponse(result);
}
