import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";

/** Les autres endroits qui affichent un calcul déjà expliqué. */
export const AUSSI_AFFICHES: Record<GraphiqueId, string[]> = {
    "presence-comparaison": ["depute:chart-presence-comparaison", "acteurs.presence-composantes"],
    "presence-par-mois": ["depute:chart-presence-evolution"],
    "jours-de-presence-par-mois": ["depute:chart-presence-jours-mensuels", "acteurs.presence-jours-mensuels"],
    "jours-de-presence-par-source": ["depute:chart-presence-sources", "acteurs.presence-sources"],
    "presence-par-annee-de-mandat": ["depute:chart-presence-annee-mandat", "acteurs.presence-annee-mandat"],
    "participation-par-mois": ["depute:chart-participation-evolution", "acteurs.presence-scrutins-evolution"],
    "votes-par-mois": ["depute:chart-participation-votes", "acteurs.presence-scrutins-votes-mensuels"],
    "fidelite-au-groupe": ["depute:kpi-vote-fidelite"],
    "repartition-des-votes": ["depute:chart-vote-positions", "depute:kpi-vote-breakdown"],
    "calendrier-activite": ["depute:depute-activity-calendar"],
    "proximite-entre-groupes": ["stats:chart-proximite-radar", "stats:table-proximite-paires",
        "stats:card-groupes-proximite-plus-proches", "stats:card-groupes-proximite-plus-eloignes"],
    "cohesion-par-mois": ["stats:entity-chart-cohesion-groupe", "groupe:chart-evolution-cohesion-legislature",
        "groupes.cohesion", "groupes.cohesion-evolution-groupes"],
    "participation-autour-du-seuil": ["stats:chart-remuneration-seuil", "stats:table-remuneration-seuil"],
    "hemicycle-d-un-scrutin": ["scrutin:scrutin-hemicycle"],
    "score-d-activite": ["depute:detail-score"],
    "remuneration-par-mois": ["depute:chart-remuneration-mois", "acteurs.remuneration-mensuelle"],
    "questions-par-type": [
        "stats:chart-questions-types", "legislatures.questions-types", "depute:kpi-questions-ecrites", "depute:kpi-questions-gouvernement", "depute:kpi-questions-orales", "acteurs.questions-depute-types",
    ],
    "themes-des-questions": [
        "stats:chart-questions-parts-themes", "legislatures.questions-parts-themes", "stats:table-questions-themes", "legislatures.questions-themes", "depute:table-questions-depute-themes", "acteurs.questions-depute-themes",
    ],
    "questions-par-groupe": [
        "stats:chart-questions-groupes", "stats:table-questions-groupes", "legislatures.questions-groupes", "stats:chart-questions-groupes-reponses", "legislatures.questions-groupes-reponses", "legislatures.questions-groupes-mots", "legislatures.questions-groupes-mots-reponses",
    ],
    "delais-de-reponse": [
        "stats:chart-questions-delais", "legislatures.questions-reponses-delais", "stats:kpi-questions-delai-median", "legislatures.questions-delai-median", "stats:kpi-questions-attente", "legislatures.questions-attente", "stats:chart-questions-etats", "legislatures.questions-reponses-etats",
    ],
    "questions-par-ministere": [
        "stats:table-questions-ministeres", "legislatures.questions-ministeres",
    ],
    "prises-de-parole-par-camp": [
        "stats:chart-paroles-prises", "legislatures.paroles-prises-camps", "stats:table-paroles-camps",
    ],
    "mots-par-camp": ["stats:chart-paroles-mots", "legislatures.paroles-mots-camps"],
    "parole-des-orateurs": [
        "stats:table-paroles-orateurs", "legislatures.paroles-orateurs-mots", "legislatures.paroles-orateurs-prises", "legislatures.paroles-gouvernement",
    ],
};
