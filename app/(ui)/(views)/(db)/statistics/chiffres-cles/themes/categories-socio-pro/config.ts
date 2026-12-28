import type { PageSection } from "@/app/(ui)/section-engine";
import { REPARTITION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/repartition.sections";
import { POPULAIRES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/populaires.sections";
import { POPULATION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/categories-socio-pro/population.sections";
/**
 * "Les catégories socio-professionnelles" — de quels horizons les
 * député·es viennent-ils/elles.
 *
 * Trois sections, deux granularités de la même vue `agg_acteurs_stats_professions` :
 * - `acteurs.professions` (`profession_categorie`, ~25 libellés fins propres
 *   à la nomenclature Assemblée) pour la répartition détaillée (donut).
 * - `acteurs.professions-famille` (`profession_famille`, ~8 grandes familles
 *   proches de la nomenclature INSEE) pour les KPI "catégories populaires"
 *   et la comparaison à la population EN EMPLOI française (pas "population
 *   active", ni la population générale — voir
 *   `population-francaise-professions.constants.ts`) — c'est le niveau
 *   auquel des % comparables sont réellement publiés, une donnée par
 *   législature (millésime Insee le plus proche de sa période).
 *
 * Voir `acteurs.handlers.ts` / `domains/statistics/references/acteurs.stats.ts`.
 */
export const CATEGORIES_SOCIO_PRO_SECTIONS: PageSection[] = [REPARTITION_SECTION, POPULAIRES_SECTION, POPULATION_SECTION];
