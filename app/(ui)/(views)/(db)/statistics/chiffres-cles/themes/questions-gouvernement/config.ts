import type { PageSection } from "@/app/(ui)/section-engine";
import { QUESTIONS_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/vue-ensemble.sections";
import { QUESTIONS_REPONSES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/reponses.sections";
import { QUESTIONS_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/groupes.sections";
import { QUESTIONS_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/classement.sections";

/** « Les questions des députés » — volumes et thèmes, réponses du Gouvernement, puis les députés qui en posent le plus et le moins. */
export const QUESTIONS_GOUVERNEMENT_SECTIONS: PageSection[] = [QUESTIONS_VUE_ENSEMBLE_SECTION, QUESTIONS_REPONSES_SECTION, QUESTIONS_GROUPES_SECTION, QUESTIONS_CLASSEMENT_SECTION];
