import { CalendarDays, History, Landmark, UserRound, Vote } from "lucide-react";
import type { PageSection } from "@/app/(ui)/section-engine";
import { TabDefinition } from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import { DEPUTE_REMUNERATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/profil/remuneration.sections";
import { DEPUTE_CALENDRIER_ACTIVITE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/calendrier.sections";
import { DEPUTE_PRESENCE_SYNTHESE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-synthese.sections";
import { DEPUTE_PRESENCE_MOIS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-mois.sections";
import { DEPUTE_PRESENCE_SOURCES_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-sources.sections";
import { DEPUTE_COMPORTEMENT_VOTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/comportement.sections";
import { DEPUTE_VOTES_RECENTS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/votes-recents.sections";
import { DEPUTE_AMENDEMENTS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/amendements.sections";
import { DEPUTE_MANDATS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/historique/mandats.sections";
import { DEPUTE_DOSSIERS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/dossiers/dossiers.sections";

// Score et badges ne sont pas une section : ils sont dans le cadre d'arÃ¨ne de
// la page (depute-page-client.tsx).

/**
 * Fiche dÃ©putÃ© : un onglet par thÃ¨me, chacun dÃ©coupÃ© en sections (ses
 * sous-thÃ¨mes, listÃ©s dans la nav latÃ©rale de l'onglet).
 */
export const DEPUTE_ONGLETS: TabDefinition<PageSection>[] = [
    { id: "profil", label: "Profil", icon: UserRound, sections: [DEPUTE_REMUNERATION_SECTION] },
    {
        id: "activite",
        label: "ActivitÃ© et prÃ©sence",
        icon: CalendarDays,
        sections: [DEPUTE_CALENDRIER_ACTIVITE_SECTION, DEPUTE_PRESENCE_SYNTHESE_SECTION, DEPUTE_PRESENCE_MOIS_SECTION, DEPUTE_PRESENCE_SOURCES_SECTION],
    },
    {
        id: "votes",
        label: "Votes et amendements",
        icon: Vote,
        sections: [DEPUTE_COMPORTEMENT_VOTE_SECTION, DEPUTE_VOTES_RECENTS_SECTION, DEPUTE_AMENDEMENTS_SECTION],
    },
    { id: "historique", label: "Mandats", icon: History, sections: [DEPUTE_MANDATS_SECTION] },
    { id: "dossiers", label: "Dossiers lÃ©gislatifs", icon: Landmark, sections: [DEPUTE_DOSSIERS_SECTION] },
];

/** Toutes les sections, Ã  plat (chargement de la fiche : on attend chacune). */
export const DEPUTE_SECTIONS: PageSection[] = DEPUTE_ONGLETS.flatMap((onglet) => onglet.sections);