import { CalendarDays, History, Landmark, MessageCircleQuestion, ShieldCheck, UserRound, Vote } from "lucide-react";
import { DEPUTE_QUESTIONS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/questions.sections";
import { DEPUTE_PRISES_DE_PAROLE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/prises-de-parole.sections";
import { DEPUTE_QUESTIONS_LISTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/questions-liste.sections";
import type { PageSection } from "@/app/(ui)/section-engine";
import { TabDefinition } from "@/app/(ui)/component-library/template/sections/tab-section/tab.types";
import { DEPUTE_REMUNERATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/profil/remuneration.sections";
import { DEPUTE_CALENDRIER_ACTIVITE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/calendrier.sections";
import { DEPUTE_PRESENCE_SYNTHESE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-synthese.sections";
import { DEPUTE_PRESENCE_MOIS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-mois.sections";
import { DEPUTE_PARTICIPATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/participation.sections";
import { DEPUTE_PRESENCE_SOURCES_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-sources.sections";
import { DEPUTE_COMPORTEMENT_VOTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/comportement.sections";
import { DEPUTE_VOTES_RECENTS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/votes-recents.sections";
import { DEPUTE_AMENDEMENTS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/amendements.sections";
import { DEPUTE_MANDATS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/historique/mandats.sections";
import { DEPUTE_DOSSIERS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/dossiers/dossiers.sections";
import { DEPUTE_HATVP_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/transparence/hatvp.sections";


/**
 * Fiche député : un onglet par thême, chacun découpé en sections (ses
 * sous-thêmes, listés dans la nav latérale de l'onglet).
 */
export const DEPUTE_ONGLETS: TabDefinition<PageSection>[] = [
    { id: "profil", label: "Profil", icon: UserRound, sections: [DEPUTE_REMUNERATION_SECTION] },
    {
        id: "activite",
        label: "Activité et présence",
        icon: CalendarDays,
        sections: [DEPUTE_CALENDRIER_ACTIVITE_SECTION, DEPUTE_PRESENCE_SYNTHESE_SECTION, DEPUTE_PRESENCE_MOIS_SECTION, DEPUTE_PRESENCE_SOURCES_SECTION, DEPUTE_PARTICIPATION_SECTION],
    },
    {
        id: "votes",
        label: "Votes et amendements",
        icon: Vote,
        sections: [DEPUTE_COMPORTEMENT_VOTE_SECTION, DEPUTE_VOTES_RECENTS_SECTION, DEPUTE_AMENDEMENTS_SECTION],
    },
    {
        id: "debats",
        label: "Débats",
        icon: MessageCircleQuestion,
        sections: [DEPUTE_QUESTIONS_SECTION, DEPUTE_PRISES_DE_PAROLE_SECTION, DEPUTE_QUESTIONS_LISTE_SECTION],
    },
    { id: "historique", label: "Mandats", icon: History, sections: [DEPUTE_MANDATS_SECTION] },
    { id: "dossiers", label: "Dossiers législatifs", icon: Landmark, sections: [DEPUTE_DOSSIERS_SECTION] },
    { id: "transparence", label: "Transparence", icon: ShieldCheck, sections: [DEPUTE_HATVP_SECTION] },
];

export const DEPUTE_SECTIONS: PageSection[] = DEPUTE_ONGLETS.flatMap((onglet) => onglet.sections);