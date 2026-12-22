import { STATS_CATALOG } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog";

/** Nombre de statistiques du mode avancé (tous domaines), compté dans le catalogue. */
export const nombreStatistiques = (): number => STATS_CATALOG.reduce((total, domaine) => total + domaine.stats.length, 0);