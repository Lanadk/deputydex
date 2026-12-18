import type { PageSection } from "@/app/(ui)/section-engine";
import { PRESENCE_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/presence-deputes/vue-ensemble.sections";
import { PRESENCE_RYTHME_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/presence-deputes/rythme.sections";
import { PRESENCE_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/presence-deputes/groupes.sections";
import { PRESENCE_ANNEES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/presence-deputes/annees.sections";

/**
 * "La présence des député·es" — vues `agg_*_presence*` de deputydex-data
 * (démarche dans `deputydex-data/src/sql/scripts/presence/README.md`), via
 * les mêmes stats catalogue que le mode avancé (`acteurs.presence-moyenne-*`,
 * `groupes.presence-*`), sur la législature du sélecteur global. Affichées
 * dans le thème « Participation & présence », après le volet participation.
 */
export const PRESENCE_DEPUTES_SECTIONS: PageSection[] = [
    PRESENCE_VUE_ENSEMBLE_SECTION,
    PRESENCE_RYTHME_SECTION,
    PRESENCE_GROUPES_SECTION,
    PRESENCE_ANNEES_SECTION,
];
