import type { PageSection } from "@/app/(ui)/section-engine";
import { PROXIMITE_ENTRE_GROUPES_PAIRES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/paires.sections";
import { PROXIMITE_ENTRE_GROUPES_GOUVERNEMENT_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/gouvernement.sections";

export const PROXIMITE_ENTRE_GROUPES_SECTIONS: PageSection[] = [
    PROXIMITE_ENTRE_GROUPES_PAIRES_SECTION,
    PROXIMITE_ENTRE_GROUPES_GOUVERNEMENT_SECTION,
];
