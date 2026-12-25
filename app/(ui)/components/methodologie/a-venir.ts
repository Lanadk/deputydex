import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import type { MethodologieThemeId } from "@/app/(ui)/components/methodologie/methodologie.types";

/*
 * Une méthodologie par calcul, quel que soit le nombre d'endroits qui l'affichent.
 *
 * Chaque endroit est désigné par une clé : `depute:`, `groupe:`, `scrutin:` ou
 * `stats:` suivi de l'identifiant du bloc, ou l'identifiant d'une statistique du
 * catalogue (`acteurs.…`, `groupes.…`). `couverture.test.ts` vérifie que tout
 * bloc et toute statistique sont couverts, une seule fois.
 */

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

/** Un graphique ou un chiffre clé du site qui n'a pas encore sa méthodologie. */
export interface MethodologieAVenir {
    id: string;
    theme: MethodologieThemeId;
    /** Ce que le calcul concerne : un député, un groupe, toute l'Assemblée… */
    lieu: string;
    titre: string;
    /** Les endroits du site qui l'affichent ; vide pour un affichage hors sections. */
    sources: string[];
}

const DEPUTE = "Un député";
const GROUPE = "Un groupe";
const GROUPES = "Les groupes comparés";
const ASSEMBLEE = "Toute l'Assemblée";
const SCRUTIN = "Un scrutin";
const DEBAT = "Un débat";
const LEGISLATURE = "Une législature";

/** `[titre, ...clés]`. Pour documenter l'un d'eux, voir `11.BALISES-METHODOLOGIE.md`, puis retirer sa ligne ici. */
type Ligne = [titre: string, ...sources: string[]];

/** La même série de présence, pour l'Assemblée comme pour une sélection de députés. */
const moyenne = (nom: string) => [`acteurs.presence-moyenne${nom}`, `legislatures.presence-moyenne${nom}`];

const LISTE: Record<MethodologieThemeId, Record<string, Ligne[]>> = {
    presence: {
        [DEPUTE]: [
            ["Taux de présence", "depute:kpi-presence-taux", "acteurs.presence"],
            ["Présence en séance", "depute:kpi-presence-seance"],
            ["Présence en commission", "depute:kpi-presence-commission"],
            ["Participation aux scrutins en personne", "depute:kpi-presence-scrutins", "depute:kpi-participation-taux"],
            ["Votes en personne", "depute:kpi-participation-personnels"],
            ["Votes par délégation", "depute:kpi-participation-delegation"],
            ["Scrutins publics pendant son mandat", "depute:kpi-participation-scrutins", "acteurs.presence-scrutins-volumes"],
            ["Présence par année civile", "acteurs.presence-annee-civile"],
            ["Présence par année parlementaire", "acteurs.presence-annee-parlementaire"],
        ],
        [GROUPE]: [
            ["Calendrier d'activité du groupe", "groupe:groupe-activity-calendar"],
            ["Taux de présence du groupe", "groupe:kpi-presence-taux", "groupes.presence"],
            ["Présence en séance du groupe", "groupe:kpi-presence-seance", "groupes.presence-seance"],
            ["Présence en commission du groupe", "groupe:kpi-presence-commission", "groupes.presence-commission"],
            ["Excusés en commission", "groupes.presence-excuses-commission"],
            ["Participation du groupe aux scrutins en personne", "groupe:kpi-presence-scrutins", "groupes.presence-scrutins"],
            ["Présence comparée à l'Assemblée", "groupe:chart-presence-comparaison", "groupes.presence-composantes-groupe"],
            ["Taux de présence du groupe, mois par mois", "groupe:chart-presence-evolution", "groupes.presence-evolution"],
            ["Participation en personne du groupe, mois par mois", "groupes.presence-scrutins-evolution"],
            ["Jours de présence par année parlementaire", "groupe:chart-presence-annee-parlementaire", "groupes.presence-annee-parlementaire-groupe"],
            ["Jours de présence par année civile", "groupes.presence-annee-civile-groupe"],
        ],
        [GROUPES]: [
            ["Classement des groupes par présence", "stats:table-presence-groupes", "stats:card-groupes-presence-extremes"],
            ["Séance, commission et scrutins par groupe", "stats:chart-presence-groupes-composantes", "groupes.presence-composantes"],
            ["Jours de présence par mois, par groupe", "groupes.presence-jours-par-mois"],
            ["Taux de présence par groupe, mois par mois", "stats:entity-chart-presence-groupe", "groupes.presence-evolution-groupes"],
            ["Jours de présence par groupe et année parlementaire", "stats:chart-presence-groupes-annee-parlementaire", "groupes.presence-annee-parlementaire"],
            ["Jours de présence par groupe et année civile", "groupes.presence-annee-civile"],
        ],
        [ASSEMBLEE]: [
            ["Taux de présence moyen", "stats:kpi-presence-taux"],
            ["Présence moyenne en séance", "stats:kpi-presence-seance"],
            ["Présence moyenne en commission", "stats:kpi-presence-commission"],
            ["Jours de présence par mois, en moyenne", "stats:kpi-presence-jours-par-mois"],
            ["Présence moyenne : séance, commission, scrutins", "stats:chart-presence-composantes", ...moyenne("")],
            ["Taux de présence moyen, mois par mois", "stats:chart-presence-evolution", ...moyenne("-evolution")],
            ["Participation en personne, mois par mois", "stats:chart-presence-scrutins-evolution", ...moyenne("-scrutins-evolution")],
            ["Jours de présence moyens, mois par mois", "stats:chart-presence-jours-mensuels", ...moyenne("-jours-mensuels")],
            ["Taux de présence selon le jour de la semaine", "stats:chart-presence-jour-semaine", ...moyenne("-jour-semaine")],
            ["Taux de présence, jour par jour", "stats:chart-presence-journaliere", ...moyenne("-journaliere")],
            ["Nombre de députés présents, jour par jour", "stats:chart-presence-deputes-presents", ...moyenne("-deputes-presents")],
            ["Taux de présence par année civile", ...moyenne("-taux-annee-civile")],
            ["Taux de présence par année parlementaire", "stats:chart-presence-annee-parlementaire", ...moyenne("-taux-annee-parlementaire")],
            ["Taux de présence par année de mandat", "stats:chart-presence-annee-mandat", ...moyenne("-taux-annee-mandat")],
            ["Jours de présence par mois, par année civile", "stats:chart-presence-annee-civile", ...moyenne("-jours-annee-civile")],
            ["Jours de présence par mois, par année parlementaire", ...moyenne("-jours-annee-parlementaire")],
            ["Jours de présence par mois, par année de mandat", ...moyenne("-jours-annee-mandat")],
            ["Présence, législature par législature", "legislatures.presence"],
        ],
        [DEBAT]: [["Nombre d'orateurs"], ["Nombre de prises de parole"], ["Nombre de chapitres"]],
    },
    votes: {
        [DEPUTE]: [
            ["Votes exprimés", "depute:kpi-vote-total"],
            ["Participation aux votes, délégations comprises", "depute:kpi-vote-participation"],
            ["Votes rebelles", "depute:kpi-vote-rebel"],
        ],
        [GROUPE]: [
            ["Scrutins auxquels le groupe a pris part", "groupe:kpi-bilan-scrutins-participes", "groupe:kpi-groupe-nb-scrutins-legislature", "groupes.scrutins-participes"],
            ["Positions au total", "groupe:kpi-bilan-total"],
            ["Votes exprimés par le groupe", "groupe:kpi-bilan-exprimes"],
            ["Absences du groupe", "groupe:kpi-bilan-absent"],
            ["Votes pour", "groupe:kpi-bilan-pour"],
            ["Votes contre", "groupe:kpi-bilan-contre"],
            ["Abstentions", "groupe:kpi-bilan-abstention"],
            ["Non-votants", "groupe:kpi-bilan-non-votant"],
            ["Bilan des votes du groupe", "groupe:chart-bilan-votes-groupe", "groupes.bilan-votes-groupe"],
            ["Participation du groupe aux votes", "groupe:kpi-groupe-average-scrutin-presence-legislature"],
            ["Participation du groupe durant la législature", "groupe:chart-evolution-participation-legislature", "groupes.participation-evolution"],
        ],
        [GROUPES]: [
            ["Bilan des votes par groupe", "stats:chart-bilan-votes-groupes", "stats:table-bilan-votes-groupes", "groupes.bilan-votes"],
            ["Présents et absents par groupe", "stats:chart-bilan-presents-absents-groupes", "stats:chart-bilan-presents-absents-groupes-pct",
                "groupes.presents-absents", "groupes.presents-absents-pct"],
            ["Votes exprimés et non-votants par groupe", "stats:chart-bilan-votes-exprimes-groupes"],
            ["Répartition pour, contre, abstention par groupe", "stats:chart-positions-vote-groupes", "groupes.positions-de-vote"],
            ["Classement des groupes par participation", "stats:table-participation-groupes", "stats:card-groupes-participation-extremes", "groupes.participation"],
            ["Participation par groupe, évolution", "stats:entity-chart-participation-groupe", "groupes.participation-evolution-groupes"],
            ["Classement des groupes par taux d'expression", "stats:table-expression-votes-groupes", "stats:card-groupes-expression-extremes", "groupes.expression-votes"],
        ],
        [ASSEMBLEE]: [
            ["Nombre de scrutins", "stats:kpi-scrutins-total-legislature", "scrutins.total"],
            ["Votes cumulés", "stats:kpi-votes-total-legislature", "votes.total"],
            ["Répartition des positions de vote", "votes.positions"],
            ["Participation aux scrutins, toutes législatures", "stats:chart-participation-evolution-assemblee", "scrutins.participation"],
        ],
        [SCRUTIN]: [
            ["Votants", "scrutin:kpi-scrutin-votants"],
            ["Suffrages exprimés", "scrutin:kpi-scrutin-exprimes"],
            ["Majorité requise", "scrutin:kpi-scrutin-requis"],
            ["Non-votants", "scrutin:kpi-scrutin-non-votants"],
            ["Répartition des voix", "scrutin:kpi-scrutin-breakdown", "scrutin:chart-scrutin-positions"],
            ["Votes par groupe", "scrutin:scrutin-groupes-table"],
        ],
    },
    groupes: {
        [GROUPE]: [
            ["Cohésion du groupe sur la législature", "groupe:kpi-groupe-vote-cohesion"],
        ],
        [GROUPES]: [
            ["Classement des groupes par cohésion", "stats:table-cohesion-groupes", "stats:card-groupes-cohesion-extremes", "groupes.cohesion-legislature"],
            ["Indice de cohésion de Hix", "groupes.cohesion-hix-legislature"],
            ["Proximité avec le Gouvernement", "stats:table-proximite-gouvernement", "groupe:kpi-groupe-gouvernement-proximity"],
        ],
    },
    travail: {
        [DEPUTE]: [
            ["Amendements déposés", "depute:kpi-amendements-deposes"],
            ["Amendements adoptés", "depute:kpi-amendements-adoptes"],
            ["Taux d'adoption de ses amendements", "depute:kpi-amendements-taux"],
            ["Questions écrites", "depute:kpi-questions-ecrites"],
            ["Questions au Gouvernement", "depute:kpi-questions-gouvernement"],
            ["Questions orales sans débat", "depute:kpi-questions-orales"],
            ["Questions par mois de mandat", "depute:kpi-questions-par-mois"],
            ["Questions par type", "acteurs.questions-depute-types"],
            ["Thèmes des questions", "depute:table-questions-depute-themes", "acteurs.questions-depute-themes"],
        ],
        [GROUPES]: [
            ["Amendements déposés par groupe", "stats:table-amendements-groupes", "legislatures.amendements-groupes"],
            ["Taux d'adoption des amendements par groupe", "legislatures.amendements-groupes-adoption"],
            ["Amendements des rapporteurs, par groupe", "stats:table-amendements-groupes-rapporteurs", "legislatures.amendements-groupes-rapporteurs"],
            ["Co-signatures d'amendements entre groupes", "stats:chart-amendements-cosignatures", "stats:table-amendements-cosignatures", "legislatures.amendements-cosignatures"],
        ],
        [ASSEMBLEE]: [
            ["Amendements déposés au total", "stats:kpi-amendements-deposes"],
            ["Taux d'adoption des amendements de députés", "stats:kpi-amendements-taux-deputes"],
            ["Taux d'adoption des amendements de rapporteurs", "stats:kpi-amendements-taux-rapporteurs"],
            ["Issue des amendements", "stats:chart-amendements-issues", "legislatures.amendements-issues"],
            ["Taux d'adoption selon l'auteur", "stats:chart-amendements-auteurs", "legislatures.amendements-adoption-auteurs"],
            ["Députés qui déposent le plus d'amendements", "stats:table-amendements-deputes", "legislatures.amendements-deputes-plus"],
            ["Députés qui font adopter le plus d'amendements", "legislatures.amendements-deputes-adoptes"],
            ["Rapporteurs qui font adopter le plus d'amendements", "stats:table-amendements-deputes-rapporteurs", "legislatures.amendements-rapporteurs-adoptes"],
            ["Textes les plus amendés", "stats:table-amendements-dossiers", "legislatures.amendements-dossiers"],
            ["Nombre de questions par type", "stats:chart-questions-types", "legislatures.questions-types"],
            ["Thèmes des questions des députés", "stats:table-questions-themes", "legislatures.questions-themes"],
            ["Part des thèmes dans les questions", "stats:chart-questions-parts-themes", "legislatures.questions-parts-themes"],
            ["Classement des députés par questions posées", "stats:table-questions-deputes", "legislatures.questions-deputes-plus", "legislatures.questions-deputes-moins"],
            ["Délai médian de réponse", "stats:kpi-questions-delai-median", "legislatures.questions-delai-median"],
            ["Questions en attente depuis plus de 2 mois", "stats:kpi-questions-attente", "legislatures.questions-attente"],
            ["Où en sont les questions écrites", "stats:chart-questions-etats", "legislatures.questions-reponses-etats"],
            ["Délais de réponse aux questions", "stats:chart-questions-delais", "legislatures.questions-reponses-delais"],
            ["Ministères les plus interrogés", "stats:table-questions-ministeres", "legislatures.questions-ministeres"],
        ],
    },
    composition: {
        [GROUPE]: [
            ["Députés du groupe", "groupe:kpi-actif-members"],
            ["Rang du groupe par nombre de membres"],
            ["Part de l'hémicycle"],
            ["Âge moyen du groupe", "groupe:kpi-age-average"],
            ["Part de femmes du groupe", "groupe:kpi-femmes-percent"],
            ["Parité du groupe", "groupe:chart-deputy-parity", "groupes.parite"],
            ["Ancienneté moyenne du groupe", "groupe:kpi-deputy-seniority"],
            ["Département d'élection", "groupe:kpi-deputy-location-from-election"],
            ["Département de naissance", "groupe:kpi-deputy-location-from-birth-dep"],
            ["Pays de naissance", "groupe:kpi-deputy-location-from-birth-pays"],
            ["Tranches d'âge du groupe", "groupe:kpi-deputy-tranche-age"],
            ["Député le plus jeune", "groupe:kpi-extreme-plus-jeune"],
            ["Député le plus âgé", "groupe:kpi-extreme-plus-age"],
            ["Familles de profession du groupe", "groupe:chart-groupe-professions-familles"],
            ["Catégories de profession du groupe", "groupe:chart-groupe-professions-categorie"],
        ],
        [GROUPES]: [
            ["Classement des groupes par âge moyen", "stats:table-age-groupes", "stats:card-groupes-age-extremes"],
            ["Classement des groupes par effectif", "stats:table-effectifs-groupes", "stats:card-groupes-effectifs-extremes", "groupes.effectifs"],
            ["Classement des groupes par féminisation", "stats:table-feminisation-groupes", "stats:card-groupes-feminisation-extremes"],
            ["Classement des groupes par ancienneté", "stats:table-cumul-mandats-groupes", "stats:card-groupes-cumul-mandats-extremes", "groupes.cumul-mandats"],
        ],
        [ASSEMBLEE]: [
            ["Députés le plus jeune et le plus âgé", "stats:card-deputes-age-extremes"],
            ["Répartition par tranche d'âge", "acteurs.age-distribution"],
            ["Part de femmes à l'Assemblée", "stats:kpi-femmes-part-actuelle"],
            ["Femmes et hommes à l'Assemblée", "stats:chart-femmes-repartition-actuelle", "acteurs.parite"],
            ["Évolution de la parité", "stats:chart-femmes-evolution-legislatures", "legislatures.parite"],
            ["Nombre de mandats cumulés", "acteurs.mandats"],
            ["Catégorie socio-professionnelle dominante", "stats:kpi-categorie-socio-pro-dominante"],
            ["Répartition par catégorie socio-professionnelle", "stats:chart-categories-socio-pro-repartition", "acteurs.professions"],
            ["Familles socio-professionnelles", "acteurs.professions-famille"],
            ["Assemblée et population en emploi", "stats:table-categories-socio-pro-population"],
            ["Agriculteurs exploitants", "stats:kpi-categorie-agriculteurs"],
            ["Ouvriers", "stats:kpi-categorie-ouvriers"],
            ["Cadres et professions intellectuelles supérieures", "stats:kpi-categorie-cadres"],
            ["Fonctionnaires", "stats:kpi-categorie-fonctionnaires"],
        ],
        [LEGISLATURE]: [["Durée de la législature"], ["Nombre de gouvernements"], ["Députés ayant siégé"],
            ["Entrées en cours de législature"], ["Entrées par motif"]],
    },
    remuneration: {
        [DEPUTE]: [
            ["Brut par mois", "depute:kpi-remuneration-mensuel"],
            ["Brut par an", "depute:kpi-remuneration-annuel"],
            ["Brut mensuel moyen", "depute:kpi-remuneration-moyen"],
            ["Brut cumulé", "depute:kpi-remuneration-cumul"],
            ["Indemnité de fonction", "depute:kpi-remuneration-fonctions"],
            ["Retenue par mois, dernière session", "depute:kpi-remuneration-retenue"],
            ["Retenues cumulées", "depute:kpi-remuneration-retenues-cumul"],
            ["Sessions avec retenue", "depute:kpi-remuneration-sessions"],
            ["Composition du brut mensuel", "depute:kpi-remuneration-composition"],
            ["Brut mensuel moyen comparé", "depute:chart-remuneration-comparaison"],
            ["Votes solennels et retenues par session", "depute:depute-remuneration-sessions-table"],
        ],
        [GROUPES]: [
            ["Brut mensuel moyen par groupe", "stats:chart-remuneration-groupes", "stats:table-remuneration-groupes", "groupes.remuneration"],
            ["Retenues pour absence, par groupe", "groupes.remuneration-retenues"],
        ],
        [ASSEMBLEE]: [
            ["Brut mensuel moyen d'un député", "stats:kpi-remuneration-moyenne"],
            ["Brut mensuel médian", "stats:kpi-remuneration-mediane"],
            ["Brut mensuel moyen le plus élevé", "stats:kpi-remuneration-max"],
            ["Brut mensuel moyen le plus bas", "stats:kpi-remuneration-min"],
            ["Députés avec une fonction rémunérée", "stats:kpi-remuneration-fonctions"],
            ["Députés avec au moins une retenue", "stats:kpi-remuneration-avec-retenue"],
            ["Retenue moyenne par député et par mois", "stats:kpi-remuneration-retenue-moyenne"],
            ["Brut total versé sur la législature", "stats:kpi-remuneration-total"],
            ["Rémunération de chaque député", "stats:table-remuneration-deputes"],
            ["Retenues par session", "stats:chart-remuneration-sessions", "stats:table-remuneration-sessions"],
            ["Sous le seuil des 2/3", "stats:kpi-seuil-dessous"],
            ["Juste au-dessus du seuil", "stats:kpi-seuil-limite"],
            ["Pile au seuil", "stats:kpi-seuil-pile"],
            ["Marge confortable au-dessus du seuil", "stats:kpi-seuil-marge"],
            ["Simulation : cas sous les 2/3", "stats:kpi-simulation-cas"],
            ["Simulation : cas sous la moitié", "stats:kpi-simulation-deux-tiers"],
            ["Simulation : députés avec une retenue", "stats:kpi-simulation-deputes"],
            ["Simulation : montant des retenues", "stats:kpi-simulation-montant", "acteurs.remuneration-simulation-retenues"],
            ["Votes solennels ou tous les scrutins", "stats:chart-remuneration-simulation-comparaison"],
            ["Participation à tous les scrutins, par session", "stats:chart-remuneration-simulation-sessions", "acteurs.remuneration-simulation-participation"],
        ],
    },
    score: {
        [DEPUTE]: [["Score d'activité sur 100"]],
        [GROUPE]: [["Score du groupe sur 100"], ["Score du groupe par thème"]],
    },
};

const identifiant = (texte: string) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const METHODOLOGIES_A_VENIR: MethodologieAVenir[] = (Object.entries(LISTE) as [MethodologieThemeId, Record<string, Ligne[]>][])
    .flatMap(([theme, lieux]) => Object.entries(lieux).flatMap(([lieu, lignes]) =>
        lignes.map(([titre, ...sources]) => ({ id: identifiant(`${lieu} ${titre}`), theme, lieu, titre, sources }))));

export const trouverAVenir = (id: string) => METHODOLOGIES_A_VENIR.find((m) => m.id === id);
