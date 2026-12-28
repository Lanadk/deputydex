import type { PageSection } from "@/app/(ui)/section-engine";
import { POSITIONS_DE_VOTE_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/positions-de-vote/classement.sections";
import { POSITIONS_DE_VOTE_BILAN_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/positions-de-vote/bilan.sections";

/**
 * "Les positions de vote des groupes" — répartition pour/contre/abstention de
 * chaque groupe politique, sur l'ensemble des scrutins de la législature.
 * Nouvelle stat catalogue `groupes.positions-de-vote` (scope aggregate,
 * shape multi-series) — voir `groupes.handlers.ts` /
 * `domains/statistics/references/groupes.stats.ts`. Conversion depuis le shape générique
 * `multi-series` (`toStackedBarData`) : une ligne par groupe, réutilisée par le récit.
 */
export const POSITIONS_DE_VOTE_SECTIONS: PageSection[] = [
    POSITIONS_DE_VOTE_CLASSEMENT_SECTION,
    POSITIONS_DE_VOTE_BILAN_SECTION,
];
