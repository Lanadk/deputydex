import type { PageSection } from "@/app/(ui)/section-engine";
import { CUMUL_MANDATS_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/cumul-mandats/groupes.sections";
/**
 * "Le cumul des mandats" — volet 1 : ancienneté moyenne par groupe. Nouvelle
 * stat catalogue `groupes.cumul-mandats` (scope aggregate, shape
 * distribution, source `agg_groupes_stats_cumul_mandats`), même gabarit que
 * `cohesion-groupes/classement.sections.tsx` (cards d'extrêmes + récit + table).
 *
 * La vue source somme la durée des mandats de type GP (appartenance à un
 * groupe) de chaque membre — c'est une ancienneté en années de siège,
 * bornée par la profondeur historique des législatures chargées en base,
 * pas un nombre de mandats de député (voir
 * `IGroupesStatsRepository.getCumulMandatsParGroupe`). Le volet 2 ("qui
 * cumule le plus de mandats", à titre individuel) n'a pas encore de vue
 * source côté deputydex-data.
 */
export const CUMUL_MANDATS_SECTIONS: PageSection[] = [CUMUL_MANDATS_GROUPES_SECTION];
