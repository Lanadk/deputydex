import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";

export const REGLES_SCORE = {
    themes: {
        id: "themes",
        title: "Que compte le score ?",
        resume: "Huit thèmes : votes solennels, scrutins ordinaires, travail en commission, interventions, questions, amendements déposés, amendements adoptés et rapports. Chacun a un poids, affiché dans le détail du score.",
        regles: [
            "Sur chaque thème, un député reçoit la part des députés qu'il devance strictement. Des ex æquo ont le même score.",
            "Les taux (votes, commission) sont des pourcentages ; les autres activités sont rapportées aux mois ou aux années de mandat.",
            "Le score global est le rang de la moyenne pondérée de ces résultats, ramené sur 100.",
        ],
        justification: "Comparer des rangs permet d'additionner des activités sans commune mesure, comme des votes et des rapports.",
        technique: ["score/referentials/ref_score_themes.sql", "score/aggregations/agg_deputes_score_themes.sql", "score/aggregations/agg_deputes_score.sql"],
    },
    quiEstClasse: {
        id: "qui-est-classe",
        title: "Pourquoi certains députés n'ont-ils pas de score ?",
        resume: "Leur activité mesurable est insuffisante pour être comparée à celle des autres.",
        regles: [
            "Un thème ne compte qu'à partir d'un minimum : {seuil.votes_solennels} votes solennels, {seuil.scrutins_ordinaires} scrutins ordinaires, {seuil.commission} convocations en commission, ou {seuil.interventions} mois de mandat.",
            "Sous ce minimum, le thème est écarté et son poids réparti sur les autres.",
            "Il faut que les thèmes retenus pèsent au moins la moitié du score.",
            "La présidence de l'Assemblée n'est pas classée : qui l'exerce ne vote pas et dirige les séances.",
        ],
        technique: ["score/aggregations/mv_deputes_score_valeurs.sql"],
    },
    ceQueLeScoreNeDitPas: {
        id: "ce-que-le-score-ne-dit-pas",
        title: "Que ne dit pas le score ?",
        resume: "Il mesure un volume d'activité visible dans les données publiques, rien d'autre.",
        limites: [
            "La qualité d'une intervention ou d'un amendement n'est pas évaluée.",
            "Le travail en circonscription et les réunions sans liste de présence sont invisibles.",
            "Compter les amendements avantage ceux qui en déposent beaucoup.",
            "Le choix des poids change le classement. Vous pouvez choisir les vôtres sur la page Classement.",
        ],
        sources: [{ label: "Page Classement : choisir son propre barème", href: "/classement" }],
    },
} satisfies Record<string, MethodologieFiche>;
