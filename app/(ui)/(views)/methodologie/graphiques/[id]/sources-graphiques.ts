import type { PageSection } from "@/app/(ui)/section-engine";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { DEPUTE_PRESENCE_SYNTHESE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-synthese.sections";
import { DEPUTE_PRESENCE_MOIS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-mois.sections";
import { DEPUTE_PRESENCE_SOURCES_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-sources.sections";
import { DEPUTE_PARTICIPATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/participation.sections";
import { DEPUTE_CALENDRIER_ACTIVITE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/calendrier.sections";
import { DEPUTE_COMPORTEMENT_VOTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/votes/comportement.sections";
import { PROXIMITE_ENTRE_GROUPES_PAIRES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/paires.sections";
import { COHESION_GROUPES_EVOLUTION_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/cohesion-groupes/evolution.sections";
import { REMUNERATION_SEUIL_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/seuil.sections";
import { DEPUTE_SCORE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score.sections";
import { DEPUTE_REMUNERATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/profil/remuneration.sections";
import { QUESTIONS_VUE_ENSEMBLE_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/vue-ensemble.sections";
import { QUESTIONS_GROUPES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/groupes.sections";
import { QUESTIONS_REPONSES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/reponses.sections";
import { PAROLES_CAMPS_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/prises-de-parole/camps.sections";
import { PAROLES_ORATEURS_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/prises-de-parole/orateurs.sections";
import { SCRUTIN_SECTIONS } from "@/app/(ui)/(views)/(db)/scrutins/[uid]/config";

/** Ce qu'il faut choisir pour afficher le graphique : un député, un scrutin, ou seulement la législature. */
export type Sujet = "depute" | "scrutin" | "legislature";

type Source = { section: PageSection; sujet: Sujet };

const depute = (section: PageSection): Source => ({ section, sujet: "depute" });
const legislature = (section: PageSection): Source => ({ section, sujet: "legislature" });

/**
 * La section du site qui affiche chaque graphique expliqué : la page d'explication
 * montre ce bloc-là, avec ses données. Expliquer un graphique de plus : son texte
 * dans `explications/`, une ligne ici, et `comprendre` sur son bloc.
 */
export const SOURCES: Record<GraphiqueId, Source> = {
    "presence-comparaison": depute(DEPUTE_PRESENCE_SYNTHESE_SECTION),
    "presence-par-mois": depute(DEPUTE_PRESENCE_MOIS_SECTION),
    "jours-de-presence-par-mois": depute(DEPUTE_PRESENCE_MOIS_SECTION),
    "jours-de-presence-par-source": depute(DEPUTE_PRESENCE_SOURCES_SECTION),
    "presence-par-annee-de-mandat": depute(DEPUTE_PRESENCE_SOURCES_SECTION),
    "participation-par-mois": depute(DEPUTE_PARTICIPATION_SECTION),
    "votes-par-mois": depute(DEPUTE_PARTICIPATION_SECTION),
    "fidelite-au-groupe": depute(DEPUTE_COMPORTEMENT_VOTE_SECTION),
    "repartition-des-votes": depute(DEPUTE_COMPORTEMENT_VOTE_SECTION),
    "calendrier-activite": depute(DEPUTE_CALENDRIER_ACTIVITE_SECTION),
    "proximite-entre-groupes": legislature(PROXIMITE_ENTRE_GROUPES_PAIRES_SECTION),
    "cohesion-par-mois": legislature(COHESION_GROUPES_EVOLUTION_SECTION),
    "participation-autour-du-seuil": legislature(REMUNERATION_SEUIL_SECTION),
    "hemicycle-d-un-scrutin": { section: SCRUTIN_SECTIONS.find((section) => section.id === "hemicycle")!, sujet: "scrutin" },
    "score-d-activite": depute(DEPUTE_SCORE_SECTION),
    "remuneration-par-mois": depute(DEPUTE_REMUNERATION_SECTION),
    "questions-par-type": legislature(QUESTIONS_VUE_ENSEMBLE_SECTION),
    "themes-des-questions": legislature(QUESTIONS_VUE_ENSEMBLE_SECTION),
    "questions-par-groupe": legislature(QUESTIONS_GROUPES_SECTION),
    "delais-de-reponse": legislature(QUESTIONS_REPONSES_SECTION),
    "questions-par-ministere": legislature(QUESTIONS_REPONSES_SECTION),
    "prises-de-parole-par-camp": legislature(PAROLES_CAMPS_SECTION),
    "mots-par-camp": legislature(PAROLES_CAMPS_SECTION),
    "parole-des-orateurs": legislature(PAROLES_ORATEURS_SECTION),
};

/** La section réduite au seul bloc expliqué : même rendu, mêmes données. */
export function sectionDuGraphique(id: GraphiqueId): PageSection | null {
    const { section } = SOURCES[id];
    const bloc = section.blocks.find((b) => b.comprendre === id);
    return bloc ? { ...section, cols: 1, mobileCols: 1, lazy: false, blocks: [{ ...bloc, comprendre: undefined, colSpan: 1, rowSpan: 1 }] } : null;
}
