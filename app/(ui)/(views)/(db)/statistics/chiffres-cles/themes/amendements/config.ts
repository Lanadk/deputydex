import type { PageSection } from "@/app/(ui)/section-engine";
import { AMENDEMENTS_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/vue-ensemble.sections";
import { AMENDEMENTS_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/groupes.sections";
import { AMENDEMENTS_DEPUTES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/deputes.sections";
import { AMENDEMENTS_COLLABORATIONS_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/collaborations.sections";
import { AMENDEMENTS_TEXTES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/textes.sections";

/** « Les amendements » — leur issue, puis les groupes, les député·es, les co-signatures et les textes. */
export const AMENDEMENTS_SECTIONS: PageSection[] = [
    AMENDEMENTS_VUE_ENSEMBLE_SECTION,
    AMENDEMENTS_GROUPES_SECTION,
    AMENDEMENTS_DEPUTES_SECTION,
    AMENDEMENTS_COLLABORATIONS_SECTION,
    AMENDEMENTS_TEXTES_SECTION,
];
