import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getLegislatureChiffresUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case";
import { prismaLegislatureOrganisationRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-organisation.repository";

/** GET /api/legislatures/[legislature]/chiffres — chiffres clés de la législature. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => {
        const parsed = parseLegislatureParams(params);
        if (isErr(parsed)) return parsed;
        // Durée de la législature en cours comptée jusqu'à aujourd'hui : la date fait partie de la clé de cache.
        return ok({ ...parsed.data, aujourdhui: new Date().toISOString().slice(0, 10) });
    },
    run: ({ legislature, aujourdhui }) => getLegislatureChiffresUseCase(prismaLegislatureOrganisationRepository, legislature, aujourdhui),
    cacheKey: ({ legislature, aujourdhui }) => ["legislature-chiffres", legislature, aujourdhui],
    messages: ({ legislature }) => ({ NOT_FOUND: `Législature inconnue : ${legislature}` }),
});
