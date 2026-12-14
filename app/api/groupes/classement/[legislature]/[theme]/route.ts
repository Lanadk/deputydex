import { createReadRoute, invalidParam } from "@/app/_shared/result-pattern/create-read-route";
import { isOk } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { isThemeIdValide } from "@/app/domains/deputes/score-classement";
import { getGroupesClassementUseCase } from "@/app/domains/groupes/use-cases/get-groupes-classement.use-case";
import { prismaGroupesClassementRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-classement.repository";

/** GET /api/groupes/classement/[legislature]/[theme] — classement des groupes sur le score global (`global`) ou un thème. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string; theme: string }) => {
        const parsed = parseLegislatureParams(params);
        if (isOk(parsed) && !isThemeIdValide(parsed.data.theme)) return invalidParam("Thème invalide");
        return parsed;
    },
    run: ({ legislature, theme }) => getGroupesClassementUseCase(prismaGroupesClassementRepository, legislature, theme),
    cacheKey: ({ legislature, theme }) => ["groupes-classement", legislature, theme],
    messages: { NOT_FOUND: "Thème introuvable" },
});
