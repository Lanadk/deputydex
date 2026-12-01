import { isErr } from "@/app/_shared/result-pattern/result";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getParticipationsSessionsUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/** GET /api/deputes/remuneration/[legislature]/participations — participation de chaque député aux votes solennels, session par session, par rapport au seuil des 2/3. */
export async function GET(
    _req: Request,
    { params }: { params: Promise<{ legislature: string }> }
): Promise<Response> {
    const { legislature } = await params;
    const parsed = parseLegislature(legislature);
    if (isErr(parsed)) return resultToResponse(parsed);

    const result = await cachedResult(
        () => getParticipationsSessionsUseCase(prismaRemunerationRepository, parsed.data),
        ["deputes-participations-solennelles", legislature]
    );

    return resultToResponse(result);
}
