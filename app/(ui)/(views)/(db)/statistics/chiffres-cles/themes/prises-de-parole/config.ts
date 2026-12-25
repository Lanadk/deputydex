import type { PageSection } from "@/app/(ui)/section-engine";
import { PAROLES_CAMPS_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/prises-de-parole/camps.sections";
import { PAROLES_ORATEURS_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/prises-de-parole/orateurs.sections";

/** « Les prises de parole en séance » — par groupe et pour le Gouvernement, puis orateur par orateur. */
export const PRISES_DE_PAROLE_SECTIONS: PageSection[] = [PAROLES_CAMPS_SECTION, PAROLES_ORATEURS_SECTION];
