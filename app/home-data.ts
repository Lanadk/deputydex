import "server-only";

import { isOk, Result } from "@/app/_shared/result-pattern/result";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { LegislatureDTO } from "@/app/domains/legislatures/dto/legislature.dto";
import { LegislatureChiffresDTO } from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { getLegislatureChiffresUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";
import { prismaLegislatureOrganisationRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-organisation.repository";
import { prismaGroupesCardsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-cards.repository";

/**
 * Données du haut de l'accueil, lues côté serveur pour que la page arrive avec son
 * héros et ses chiffres clés (référencement). Le reste (mini-graphiques, actu du
 * mois) est chargé par le client quand il approche de l'écran. `null` : bloc
 * indisponible (erreur serveur, ou rien à montrer) — le client le charge alors lui-même.
 */
export type HomeData = {
    legislature: LegislatureDTO | null;
    legislatures: LegislatureDTO[] | null;
    groupes: GroupeCardDTO[] | null;
    chiffres: LegislatureChiffresDTO | null;
};

/** La donnée d'un Result réussi ; `null` en cas d'erreur (métier ou technique), journalisée. */
async function donnee<T>(lecture: () => Promise<Result<T, unknown>>): Promise<T | null> {
    try {
        const result = await lecture();
        return isOk(result) ? result.data : null;
    } catch (error) {
        console.error(error);
        return null;
    }
}

/**
 * Lit les données du haut de l'accueil pour la législature EN COURS (pas celle
 * du sélecteur), avec les mêmes use-cases et les mêmes clés de cache que les
 * routes API correspondantes : l'accueil et l'API partagent le cache serveur.
 */
export async function getHomeData(): Promise<HomeData> {
    const [legislature, legislatures] = await Promise.all([
        donnee(() => cachedResult(() => getCurrentLegislatureUseCase(prismaLegislaturesRepository), ["legislature-current"])),
        donnee(() => cachedResult(() => getAllLegislaturesUseCase(prismaLegislaturesRepository), ["legislatures-all"])),
    ]);
    if (!legislature) return { legislature, legislatures, groupes: null, chiffres: null };

    const numero = legislature.number;
    const n = String(numero);
    const aujourdhui = new Date().toISOString().slice(0, 10);

    const [groupes, chiffres] = await Promise.all([
        donnee(() => cachedResult(() => getGroupeCardsUseCase(prismaGroupesCardsRepository, numero), ["groupe-cards", n])),
        donnee(() => cachedResult(() => getLegislatureChiffresUseCase(prismaLegislatureOrganisationRepository, numero, aujourdhui), ["legislature-chiffres", n, aujourdhui])),
    ]);

    return { legislature, legislatures, groupes, chiffres };
}
