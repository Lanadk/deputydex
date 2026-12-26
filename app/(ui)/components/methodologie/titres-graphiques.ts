import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";

/** Le titre de chaque graphique expliqué, écrit une fois : pour son bloc sur le site et pour sa méthodologie. */
export const TITRES_GRAPHIQUES: Record<GraphiqueId, string> = {
    "presence-comparaison": "Taux de présence comparé à son groupe et à l'Assemblée",
    "presence-par-mois": "Taux de présence, mois par mois",
    "jours-de-presence-par-mois": "Jours de présence par mois",
    "jours-de-presence-par-source": "Jours de présence par source",
    "presence-par-annee-de-mandat": "Jours de présence par mois, par année de mandat",
    "participation-par-mois": "Participation aux scrutins, mois par mois",
    "votes-par-mois": "Nombre de votes du député par mois",
    "fidelite-au-groupe": "Fidélité au groupe",
    "repartition-des-votes": "Répartition des votes du député par position",
    "calendrier-activite": "Calendrier d'activité : votes et amendements",
    "proximite-entre-groupes": "Proximité de vote : avec qui vote chaque groupe ?",
    "cohesion-par-mois": "Cohésion des groupes : votes alignés, mois par mois",
    "participation-autour-du-seuil": "Participation de chaque député aux votes solennels, session par session",
    "hemicycle-d-un-scrutin": "Répartition des votes dans l'hémicycle",
    "score-d-activite": "Score d'activité, classement par thème",
    "remuneration-par-mois": "Rémunération brute estimée, mois par mois",
    "questions-par-type": "Nombre de questions par type",
    "themes-des-questions": "Part des thèmes dans les questions",
    "questions-par-groupe": "Questions posées par groupe",
    "delais-de-reponse": "En combien de temps arrivent les réponses",
    "questions-par-ministere": "Les ministères interrogés",
    "prises-de-parole-par-camp": "Prises de parole par camp",
    "mots-par-camp": "Mots prononcés par camp",
    "parole-des-orateurs": "La parole de chaque orateur",
};
