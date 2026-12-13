import "server-only";

import { isOk, Result } from "@/app/_shared/result-pattern/result";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { LegislatureDTO } from "@/app/domains/legislatures/dto/legislature.dto";
import { LegislatureChiffresDTO } from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import { DeputesTendancesDTO } from "@/app/domains/deputes/dto/deputes-tendances.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { ScrutinListPageDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";
import { ScrutinPlusSerreDTO } from "@/app/domains/scrutins/dto/scrutin-plus-serre.dto";
import { HOME_DERNIERS_VOTES } from "@/app/(ui)/components/home/home-mois.helpers";
import { parseScrutinListFilters } from "@/app/domains/scrutins/filters/scrutin-list.filters";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { getAllLegislaturesUseCase } from "@/app/domains/legislatures/use-cases/get-all-legislatures.use-case";
import { getLegislatureChiffresUseCase } from "@/app/domains/legislatures/use-cases/get-legislature-chiffres.use-case";
import { getDeputesTendancesUseCase } from "@/app/domains/deputes/use-cases/get-deputes-tendances.use-case";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";
import { getScrutinsListUseCase } from "@/app/domains/scrutins/use-cases/get-scrutins-list.use-case";
import { getScrutinPlusSerreUseCase } from "@/app/domains/scrutins/use-cases/get-scrutin-plus-serre.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";
import { prismaLegislatureOrganisationRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-organisation.repository";
import { prismaDeputesTendancesRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-tendances.repository";
import { prismaGroupesCardsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-cards.repository";
import { prismaScrutinListRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutin-list.repository";
import { prismaScrutinsPeriodeRepository } from "@/app/infrastructure/scrutins/repositories/prisma-scrutins-periode.repository";
import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";
import { StatDomain } from "@/app/_shared/statistics/stat-scope.types";
import { STAT_HANDLERS } from "@/app/api/statistics/_handlers/stat-handlers.registry";

/**
 * Données de l'accueil, lues côté serveur pour que la page arrive remplie
 * (référencement, aucun appel API au chargement). `null` : bloc indisponible
 * (erreur serveur, ou rien à montrer) — le client le charge alors lui-même.
 */
export type HomeData = {
    legislature: LegislatureDTO | null;
    legislatures: LegislatureDTO[] | null;
    groupes: GroupeCardDTO[] | null;
    chiffres: LegislatureChiffresDTO | null;
    derniers: ScrutinListPageDTO | null;
    tendances: DeputesTendancesDTO | null;
    plusSerre: ScrutinPlusSerreDTO | null;
    /** Stat legislatures/presence-moyenne-deputes-presents (députés présents, jour de séance par jour de séance). */
    presence: RawStatData | null;
    /** Stat votes/positions de la législature (distribution Pour, Contre…). */
    positions: RawStatData | null;
    /** Stat scrutins/participation, toutes législatures (taux mensuel). */
    participation: RawStatData | null;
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

/** Une stat du catalogue, lue comme le fait `/api/statistics/[domain]/[statId]` (même clé de cache). */
function lireStat(domain: StatDomain, statId: string, filters?: Record<string, unknown>): Promise<RawStatData | null> {
    const handler = STAT_HANDLERS[domain]?.[statId];
    if (!handler) return Promise.resolve(null);
    const filtersRaw = filters ? JSON.stringify(filters) : "";
    return donnee(() => cachedResult(() => handler({ filters }), ["stat", domain, statId, "", filtersRaw]));
}

/**
 * Lit toutes les données de l'accueil pour la législature EN COURS (pas celle
 * du sélecteur), avec les mêmes use-cases et les mêmes clés de cache que les
 * routes API correspondantes : l'accueil et l'API partagent le cache serveur.
 */
export async function getHomeData(): Promise<HomeData> {
    const [legislature, legislatures] = await Promise.all([
        donnee(() => cachedResult(() => getCurrentLegislatureUseCase(prismaLegislaturesRepository), ["legislature-current"])),
        donnee(() => cachedResult(() => getAllLegislaturesUseCase(prismaLegislaturesRepository), ["legislatures-all"])),
    ]);

    const vide: HomeData = {
        legislature, legislatures, groupes: null, chiffres: null, derniers: null, tendances: null, plusSerre: null,
        presence: null, positions: null, participation: null,
    };
    if (!legislature) return vide;

    const numero = legislature.number;
    const n = String(numero);
    const aujourdhui = new Date().toISOString().slice(0, 10);

    const filtresDerniers = parseScrutinListFilters(numero, { pageSize: String(HOME_DERNIERS_VOTES) });

    const [groupes, chiffres, derniers, tendances, plusSerre, presence, positions, participation] = await Promise.all([
        donnee(() => cachedResult(() => getGroupeCardsUseCase(prismaGroupesCardsRepository, numero), ["groupe-cards", n])),
        donnee(() => cachedResult(() => getLegislatureChiffresUseCase(prismaLegislatureOrganisationRepository, numero, aujourdhui), ["legislature-chiffres", n, aujourdhui])),
        donnee(() => cachedResult(() => getScrutinsListUseCase(prismaScrutinListRepository, filtresDerniers), ["scrutins-list", JSON.stringify(filtresDerniers)])),
        donnee(() => cachedResult(() => getDeputesTendancesUseCase(prismaDeputesTendancesRepository, numero), ["deputes-tendances", n])),
        donnee(() => cachedResult(() => getScrutinPlusSerreUseCase(prismaScrutinsPeriodeRepository, numero), ["scrutin-plus-serre", n])),
        lireStat("legislatures", "presence-moyenne-deputes-presents", { legislature: numero }),
        lireStat("votes", "positions", { legislature: numero }),
        lireStat("scrutins", "participation"),
    ]);

    return { legislature, legislatures, groupes, chiffres, derniers, tendances, plusSerre, presence, positions, participation };
}
