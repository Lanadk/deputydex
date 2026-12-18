import type { PageSection } from "@/app/(ui)/section-engine";
import { EFFECTIFS_GROUPES_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/effectifs-groupes/classement.sections";
/**
 * "La taille des groupes parlementaires" — classement des groupes par
 * effectif actuel. Zéro nouveau backend : `groupesGateway.getGroupesCards`
 * (déjà consommé par `age-des-deputes`/`feminisation-groupes.sections.ts`)
 * porte déjà `groupeCountMembers` par groupe — ne filtre plus que le groupe
 * "NI (groupe technique)" (`TBD`/`PO0`, voir prisma-groupes-cards.repository.ts) ;
 * les VRAIS Non inscrits (NI-16/NI-17) y sont désormais inclus, comme
 * n'importe quel autre groupe ayant un effectif. Pas besoin de repasser par
 * `statisticsGateway.fetchStat`.
 */
export const EFFECTIFS_GROUPES_SECTIONS: PageSection[] = [EFFECTIFS_GROUPES_CLASSEMENT_SECTION];
