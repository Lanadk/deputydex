import "server-only";

import { cache } from "react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { lireOuNull } from "@/app/_shared/http/lire-ou-null";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";
import { isNonInscrit } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";

/** Législature en cours et ses députés en exercice ; `null` : lecture impossible. */
export type DeputesEnExercice = {
    legislature: number | null;
    deputes: DeputeListItemDTO[] | null;
};

/**
 * Lit, côté serveur, les députés en exercice de la législature EN COURS.
 * Une lecture par requête (`cache`), partagée entre `generateMetadata` et la page.
 */
export const getDeputesEnExercice = cache(async (): Promise<DeputesEnExercice> => {
    const legislature = await lireOuNull(() => legislaturesGateway.getCurrent());
    if (!legislature) return { legislature: null, deputes: null };
    const deputes = await lireOuNull(() => deputesGateway.getDeputesList(legislature.number));
    return { legislature: legislature.number, deputes };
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
 * pas un groupe). `null` : lecture impossible.
 */
export const getGroupesCount = cache(async (): Promise<number | null> => {
    const { legislature } = await getDeputesEnExercice();
    if (legislature === null) return null;
    const cartes = await lireOuNull(() => groupesGateway.getGroupesCards(legislature));
    return cartes && cartes.filter((groupe) => !isNonInscrit(groupe.groupeCode)).length;
});

/** Nombre de scrutins de la législature en cours (tous, pas seulement les importants). `null` : lecture impossible. */
export const getScrutinsCount = cache(async (): Promise<number | null> => {
    const { legislature } = await getDeputesEnExercice();
    if (legislature === null) return null;
    return (await lireOuNull(() => scrutinsGateway.getScrutinsTotal(legislature)))?.total ?? null;
});

/** Nombre de législatures couvertes (toutes celles de la base). `null` : lecture impossible. */
export const getLegislaturesCount = cache(async (): Promise<number | null> => {
    return (await lireOuNull(() => legislaturesGateway.getAll()))?.length ?? null;
});
