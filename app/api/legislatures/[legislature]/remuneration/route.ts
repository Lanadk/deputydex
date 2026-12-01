import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getAssembleeRemunerationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/legislatures/[legislature]/remuneration — rémunération estimée de l'ensemble des députés et retenues par session. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ legislature: string }> }
): Promise<Response> {
    const { legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getAssembleeRemunerationUseCase(prismaRemunerationRepository, parsed.data),
        ["assemblee-remuneration", legislature]
    );

    return resultToResponse(result, { NOT_FOUND: "Pas de donnée de rémunération pour cette législature" });
}
