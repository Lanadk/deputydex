import type { PageSection } from "@/app/(ui)/section-engine";
import { EXPRESSION_VOTES_CLASSEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/expression-votes/classement.sections";
/**
 * "L'expression des votes" : quand les député·es d'un groupe votent, à
 * quelle fréquence tranchent-ils (pour ou contre) plutôt que de s'abstenir ?
 * Stat catalogue `groupes.expression-votes` (source
 * `agg_groupes_stats_expression_votes`).
 */
export const EXPRESSION_VOTES_SECTIONS: PageSection[] = [EXPRESSION_VOTES_CLASSEMENT_SECTION];
