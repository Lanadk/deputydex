import type { PageSection } from "@/app/(ui)/section-engine";
import { COHESION_GROUPES_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/cohesion-groupes/classement.sections";
import { COHESION_GROUPES_EVOLUTION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/cohesion-groupes/evolution.sections";

/**
 * "La cohésion des groupes" — à quel point les membres d'un même groupe
 * votent-ils ensemble. Stats catalogue : `groupes.cohesion-legislature`
 * (part des votes alignés, mise en avant) et `groupes.cohesion-hix-legislature`
 * (indice de Hix, en complément), source `agg_groupes_stats_cohesion_legislature`,
 * pour le classement ; `groupes.cohesion-evolution-groupes` (source
 * `agg_groupes_stats_cohesion_mensuelle`) pour l'évolution superposée par
 * groupe — même principe que `participation-presence.sections.ts`.
 * Définition des deux mesures : agg_groupes_stats_cohesion_legislature.sql
 * côté deputydex-data.
 */
export const COHESION_GROUPES_SECTIONS: PageSection[] = [
    COHESION_GROUPES_CLASSEMENT_SECTION,
    COHESION_GROUPES_EVOLUTION_SECTION,
];
