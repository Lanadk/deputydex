import type { PageSection } from "@/app/(ui)/section-engine";
import { REMUNERATION_ASSEMBLEE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/assemblee.sections";
import { REMUNERATION_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/groupes.sections";
import { REMUNERATION_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/classement.sections";
import { REMUNERATION_RETENUES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/retenues.sections";
import { REMUNERATION_SEUIL_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/seuil.sections";
import { REMUNERATION_SIMULATION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/simulation.sections";

/**
 * « La rémunération des député·es » — brut estimé (indemnité parlementaire,
 * fonctions rémunérées, retenues de l'art. 159), pour l'Assemblée, par groupe,
 * par député et session par session. Source : vues agg_*_remuneration de
 * deputydex-data, via les routes /api/…/remuneration.
 */
export const REMUNERATION_DEPUTES_SECTIONS: PageSection[] = [
    REMUNERATION_ASSEMBLEE_SECTION,
    REMUNERATION_GROUPES_SECTION,
    REMUNERATION_CLASSEMENT_SECTION,
    REMUNERATION_RETENUES_SECTION,
    REMUNERATION_SEUIL_SECTION,
    REMUNERATION_SIMULATION_SECTION,
];
