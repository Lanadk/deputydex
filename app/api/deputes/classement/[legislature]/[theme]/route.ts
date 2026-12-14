import { createReadRoute, invalidParam } from "@/app/_shared/result-pattern/create-read-route";
import { isOk } from "@/app/_shared/result-pattern/result";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { isThemeIdValide } from "@/app/domains/deputes/score-classement";
import { getDeputesClassementUseCase } from "@/app/domains/deputes/use-cases/get-deputes-classement.use-case";
import { prismaDeputesClassementRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-classement.repository";

/** GET /api/deputes/classement/[legislature]/[theme] — classement des députés sur le score global (`global`) ou un thème. */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string; theme: string }) => {
        const parsed = parseLegislatureParams(params);
        if (isOk(parsed) && !isThemeIdValide(parsed.data.theme)) return invalidParam("Thème invalide");
        return parsed;
    },
    run: ({ legislature, theme }) => getDeputesClassementUseCase(prismaDeputesClassementRepository, legislature, theme),
    cacheKey: ({ legislature, theme }) => ["deputes-classement", legislature, theme],
    messages: { NOT_FOUND: "Thème introuvable" },
});
