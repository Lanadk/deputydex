import {CalendarDays, Users, Vote} from "lucide-react";
import type { PageSection } from "@/app/(ui)/section-engine";
import {TabDefinition} from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import {GROUPE_ACTIVITE_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/activite/activite.sections";
import {GROUPE_COMPOSITION_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/composition/composition.sections";
import {GROUPE_MEMBRES_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/composition/membres.sections";
import {GROUPE_PRESENCE_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/activite/presence.sections";
import {GROUPE_VOTES_COHESION_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/votes/votes-cohesion.sections";
import {GROUPE_VOTES_BILAN_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/votes/votes-bilan.sections";
import {GROUPE_COMPORTEMENT_POLITIQUE_SECTION} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/votes/comportement-politique.sections";

/**
 * Fiche groupe : un onglet par thème, comme la fiche député, chacun découpé en
 * sections (ses sous-thèmes, listés dans la nav latérale de l'onglet). Chaque
 * section est déclarée dans `sections/`, avec les entrées de registry de ses blocs.
 */
export const GROUPE_ONGLETS: TabDefinition<PageSection>[] = [
    {id: 'composition', label: 'Composition', icon: Users, sections: [GROUPE_COMPOSITION_SECTION, GROUPE_MEMBRES_SECTION]},
    {id: 'activite', label: 'Activité et présence', icon: CalendarDays, sections: [GROUPE_ACTIVITE_SECTION, GROUPE_PRESENCE_SECTION]},
    {id: 'votes', label: 'Votes', icon: Vote, sections: [GROUPE_VOTES_COHESION_SECTION, GROUPE_VOTES_BILAN_SECTION, GROUPE_COMPORTEMENT_POLITIQUE_SECTION]},
];

/** Toutes les sections, à plat (chargement de la fiche : on attend chacune). */
export const GROUPES_SECTIONS: PageSection[] = GROUPE_ONGLETS.flatMap((onglet) => onglet.sections);
