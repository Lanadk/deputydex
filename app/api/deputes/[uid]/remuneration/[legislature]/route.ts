import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getDeputeRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/deputes/[uid]/remuneration/[legislature] — rémunération brute estimée d'un député. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ uid: string; legislature: string }> }
): Promise<Response> {
    const { uid, legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getDeputeRemunerationUseCase(prismaRemunerationRepository, uid, parsed.data),
        ["depute-remuneration", uid, legislature]
    );

    return resultToResponse(result, { NOT_FOUND: "Pas de mandat pour ce député sur cette législature" });
}
