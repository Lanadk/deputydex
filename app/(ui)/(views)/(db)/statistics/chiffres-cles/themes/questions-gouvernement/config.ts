import type { PageSection } from "@/app/(ui)/section-engine";
import { QUESTIONS_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/vue-ensemble.sections";
import { QUESTIONS_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/classement.sections";

/** « Les questions au Gouvernement » — volumes et thèmes, puis les députés qui en posent le plus et le moins. */
export const QUESTIONS_GOUVERNEMENT_SECTIONS: PageSection[] = [QUESTIONS_VUE_ENSEMBLE_SECTION, QUESTIONS_CLASSEMENT_SECTION];
