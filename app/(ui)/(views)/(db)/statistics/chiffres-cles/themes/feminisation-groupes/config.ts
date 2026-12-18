import type { PageSection } from "@/app/(ui)/section-engine";
import { FEMINISATION_GROUPES_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/feminisation-groupes/classement.sections";
/**
 * "La féminisation des groupes politiques" — classement de tous les groupes
 * par taux de féminisation, + récit généré ("le plus/moins féminisé",
 * "celui qui a le plus intégré/perdu de femmes"). "Non inscrits" exclu :
 * pas un groupe politique — voir la méthodologie dans
 * `prisma-groupes-stats.repository.ts` (`getPariteParGroupe` /
 * `getFeminisationMouvements`) pour la définition précise d'"intégrée"/"partie".
 */
export const FEMINISATION_GROUPES_SECTIONS: PageSection[] = [FEMINISATION_GROUPES_CLASSEMENT_SECTION];
