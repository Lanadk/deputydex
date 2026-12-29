import "server-only";

import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { lireOuNull } from "@/app/_shared/http/lire-ou-null";
import { LegislatureDTO } from "@/app/domains/legislatures/dto/legislature.dto";
import { LegislatureChiffresDTO } from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";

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

/** Lit les données du haut de l'accueil pour la législature EN COURS (pas celle du sélecteur). */
export async function getHomeData(): Promise<HomeData> {
    const [legislature, legislatures] = await Promise.all([
        lireOuNull(() => legislaturesGateway.getCurrent()),
        lireOuNull(() => legislaturesGateway.getAll()),
    ]);
    if (!legislature) return { legislature, legislatures, groupes: null, chiffres: null };

    const [groupes, chiffres] = await Promise.all([
        lireOuNull(() => groupesGateway.getGroupesCards(legislature.number)),
        lireOuNull(() => legislaturesGateway.getChiffres(legislature.number)),
    ]);

    return { legislature, legislatures, groupes, chiffres };
}
