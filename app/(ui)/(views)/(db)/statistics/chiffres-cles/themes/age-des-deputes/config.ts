import type { PageSection } from "@/app/(ui)/section-engine";
import { AGE_INDIVIDUEL_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/age-des-deputes/individuel.sections";
import { AGE_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/age-des-deputes/groupes.sections";
/**
 * "L'âge des député·es" — deux sections bien séparées (deux ancres distinctes
 * dans le sommaire, pas un seul bloc mélangeant les deux niveaux) :
 * - le classement des groupes par moyenne d'âge (méthodologie :
 *   `prisma-groupes-stats.repository.ts`, `getAgeParGroupe`) ;
 * - les extrêmes à titre individuel, le/la député·e le/la plus jeune et le/la
 *   doyen·ne (méthodologie : `prisma-deputes-age.repository.ts`,
 *   `getAgeExtremes`).
 * Gabarit copié sur `feminisation-groupes/classement.sections.tsx` (cards d'extrêmes +
 * récit + table de classement), adapté à l'âge.
 */
export const AGE_DES_DEPUTES_SECTIONS: PageSection[] = [AGE_INDIVIDUEL_SECTION, AGE_GROUPES_SECTION];
