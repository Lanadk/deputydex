import type { PageSection } from "@/app/(ui)/section-engine";
import { FEMMES_ASSEMBLEE_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/femmes-assemblee/vue-ensemble.sections";
/**
 * "Femmes à l'Assemblée" — premier thème "Chiffres clés" réellement branché,
 * sert de gabarit aux suivants. Zéro nouveau backend : réutilise tel quel
 * `acteurs.parite` (répartition actuelle) et `legislatures.parite`
 * (évolution) via `statisticsGateway.fetchStat`, exactement les mêmes
 * handlers que ceux consommés par `StatViewer` en mode avancé — seule la
 * présentation change (page éditoriale figée plutôt que stat interchangeable
 * et comparable).
 */
export const FEMMES_ASSEMBLEE_SECTIONS: PageSection[] = [FEMMES_ASSEMBLEE_VUE_ENSEMBLE_SECTION];
