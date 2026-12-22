import "server-only";

import { cache } from "react";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { isOk } from "@/app/_shared/result-pattern/result";
import { isNonInscrit } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";
import { prismaGroupesCardsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-cards.repository";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { getScrutinsTotalUseCase } from "@/app/domains/scrutins/use-cases/get-scrutins-total.use-case";
import { prismaScrutinsStatsRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutins-stats.repository";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";
import { getDeputesListUseCase } from "@/app/domains/deputes/use-cases/get-deputes-list.use-case";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { prismaDeputeListRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-list.repository";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";

/** Législature en cours et ses députés en exercice ; `null` : lecture impossible (base injoignable). */
export type DeputesEnExercice = {
    legislature: number | null;
    deputes: DeputeListItemDTO[] | null;
};

/**
 * Lit, côté serveur, les députés en exercice de la législature EN COURS. Mêmes use-cases et mêmes clés de
 * cache que les routes API (`legislature-current`, `depute-list`) : pages, titres et API partagent ce cache.
 * Une lecture par requête (`cache`), partagée entre `generateMetadata` et la page.
 */
export const getDeputesEnExercice = cache(async (): Promise<DeputesEnExercice> => {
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
        return { legislature: numero, deputes: isOk(deputes) ? deputes.data : null };
    } catch (error) {
        console.error(error);
        return { legislature: null, deputes: null };
    }
});

/** Législature en cours et nombre de députés en exercice, pour les titres qui l'annoncent. */
export type AssembleeCounts = {
    legislature: number | null;
    deputes: number | null;
};

export const getAssembleeCounts = cache(async (): Promise<AssembleeCounts> => {
    const { legislature, deputes } = await getDeputesEnExercice();
    return { legislature, deputes: deputes ? deputes.length : null };
});

/**
 * Nombre de groupes parlementaires de la législature en cours, sans les non-inscrits (qui ne forment
 * pas un groupe). Mêmes clés de cache que la route des cartes de groupes. `null` : lecture impossible.
 */
export const getGroupesCount = cache(async (): Promise<number | null> => {
    try {
        const { legislature } = await getDeputesEnExercice();
        if (legislature === null) return null;
        const cartes = await cachedResult(
            () => getGroupeCardsUseCase(prismaGroupesCardsRepository, legislature),
            ["groupe-cards", String(legislature)]
        );
        return isOk(cartes) ? cartes.data.filter((groupe) => !isNonInscrit(groupe.groupeCode)).length : null;
    } catch (error) {
        console.error(error);
        return null;
    }
});

/** Nombre de scrutins de la législature en cours (tous, pas seulement les importants). `null` : lecture impossible. */
export const getScrutinsCount = cache(async (): Promise<number | null> => {
    try {
        const { legislature } = await getDeputesEnExercice();
        if (legislature === null) return null;
        const total = await cachedResult(
            () => getScrutinsTotalUseCase(prismaScrutinsStatsRepository, legislature),
            ["scrutins-total", String(legislature)]
        );
        return isOk(total) ? total.data.total : null;
    } catch (error) {
        console.error(error);
        return null;
    }
});

/** Nombre de législatures couvertes (toutes celles de la base). `null` : lecture impossible. */
export const getLegislaturesCount = cache(async (): Promise<number | null> => {
    try {
        const legislatures = await cachedResult(
            () => getAllLegislaturesUseCase(prismaLegislaturesRepository),
            ["legislatures-all"]
        );
        return isOk(legislatures) ? legislatures.data.length : null;
    } catch (error) {
        console.error(error);
        return null;
    }
});