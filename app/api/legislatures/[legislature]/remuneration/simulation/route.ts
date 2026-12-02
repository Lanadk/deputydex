import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getRemunerationSimulationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/legislatures/[legislature]/remuneration/simulation — retenue de l'art. 159 simulée sur tous les scrutins publics, à côté de la retenue réelle. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ legislature: string }> }
): Promise<Response> {
    const { legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getRemunerationSimulationUseCase(prismaRemunerationRepository, parsed.data),
        ["remuneration-simulation-tous-scrutins", legislature]
    );

    return resultToResponse(result, { NOT_FOUND: "Pas de simulation de retenue pour cette législature" });
}
