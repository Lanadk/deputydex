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
};
