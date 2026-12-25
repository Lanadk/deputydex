import { createReadRoute, invalidParam } from "@/app/_shared/result-pattern/create-read-route";
import { isErr, ok } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { PERIMETRE_LEGISLATURE, perimetreType } from "@/app/domains/debats/prises-de-parole-perimetre";
import { isTypeDebat } from "@/app/domains/debats/type-debat";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** GET /api/debats/[legislature]/prises-de-parole?type= — prises de parole et mots de la législature, ou d'un type de débat. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }, req) => {
        const parsed = parseLegislatureParams(params);
        if (isErr(parsed)) return parsed;
        const type = new URL(req.url).searchParams.get("type");
        if (type !== null && !isTypeDebat(type)) return invalidParam("Type de débat inconnu");
        return ok({ ...parsed.data, perimetre: type ? perimetreType(type) : PERIMETRE_LEGISLATURE });
    },
    run: ({ legislature, perimetre }) => getPrisesDeParoleUseCase(prismaDebatsRepository, legislature, perimetre),
    cacheKey: ({ legislature, perimetre }) => ["debats-prises-de-parole", legislature, perimetre],
});
