import "server-only";

import { cache } from "react";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { isOk } from "@/app/_shared/result-pattern/result";
import { getDeputesListUseCase } from "@/app/domains/deputes/use-cases/get-deputes-list.use-case";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { prismaDeputeListRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-list.repository";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";

/** Législature en cours et nombre de députés en exercice ; `null` : lecture impossible (base injoignable). */
export type AssembleeCounts = {
    legislature: number | null;
    deputes: number | null;
};

/**
 * Lit, côté serveur, le nombre de députés en exercice de la législature EN COURS. Mêmes use-cases et
 * mêmes clés de cache que les routes API (`legislature-current`, `depute-list`) : titres et pages
 * partagent ce cache, et le chiffre annoncé est celui de la liste. Une lecture par requête (`cache`),
 * partagée entre `generateMetadata` et la page.
 */
export const getAssembleeCounts = cache(async (): Promise<AssembleeCounts> => {
    try {
        const legislature = await cachedResult(
            () => getCurrentLegislatureUseCase(prismaLegislaturesRepository),
            ["legislature-current"]
        );
        if (!isOk(legislature)) return { legislature: null, deputes: null };

        const numero = legislature.data.number;
        const deputes = await cachedResult(
            () => getDeputesListUseCase(prismaDeputeListRepository, numero),
            ["depute-list", String(numero)]
        );
        return { legislature: numero, deputes: isOk(deputes) ? deputes.data.length : null };
    } catch (error) {
        console.error(error);
        return { legislature: null, deputes: null };
    }
});
