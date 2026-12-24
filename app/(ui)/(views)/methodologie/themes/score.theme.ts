import type { MethodologieTheme } from "@/app/(ui)/(views)/methodologie/methodologie.types";

export const SCORE_THEME: MethodologieTheme = {
    id: "score",
    title: "Score d'activité",
    enBref: "Le score est un rang ramené sur 100, pas une note : 80 signifie que ce député devance 80 % des députés classés de la législature.",
    phrases: [
        {
            aEviter: "Ce député a un score de 80 : il est actif à 80 %.",
            juste: "Avec un score de 80, ce député devance 80 % des députés classés de la législature.",
        },
        {
            aEviter: "Ce député est le meilleur élu de son département.",
            juste: "Ce député a le score d'activité le plus élevé de son département. Le score compte des actes, il ne juge ni leur qualité ni les positions défendues.",
        },
        {
            aEviter: "Un score de 0 sur les rapports montre qu'il ne fait rien.",
            juste: "Tous les députés sans rapport ont 0 sur ce thème.",
        },
    ],
    fiches: [
        {
            id: "themes",
            title: "Que compte le score ?",
            resume: "Huit thèmes : votes solennels, scrutins ordinaires, travail en commission, interventions, questions, amendements déposés, amendements adoptés et rapports. Chacun a un poids, visible dans « Refaites le calcul ».",
            regles: [
                "Sur chaque thème, un député reçoit la part des députés qu'il devance strictement. Des ex æquo ont le même score.",
                "Les taux (votes, commission) sont des pourcentages ; les autres activités sont rapportées aux mois ou aux années de mandat.",
                "Le score global est le rang de la moyenne pondérée de ces résultats, ramené sur 100.",
            ],
            justification: "Comparer des rangs permet d'additionner des activités sans commune mesure, comme des votes et des rapports.",
            technique: ["score/referentials/ref_score_themes.sql", "score/aggregations/agg_deputes_score_themes.sql", "score/aggregations/agg_deputes_score.sql"],
        },
        {
            id: "qui-est-classe",
            title: "Pourquoi certains députés n'ont-ils pas de score ?",
            resume: "Il n'y a pas assez de matière pour les comparer aux autres.",
            regles: [
                "Un thème ne compte qu'à partir d'un minimum : 5 votes solennels, 100 scrutins ordinaires, 10 convocations en commission, ou 3 mois de mandat.",
                "Sous ce minimum, le thème est écarté et son poids réparti sur les autres.",
                "Il faut que les thèmes retenus pèsent au moins la moitié du score.",
                "La présidence de l'Assemblée n'est pas classée : qui l'exerce ne vote pas et dirige les séances.",
            ],
            technique: ["score/aggregations/mv_deputes_score_valeurs.sql"],
        },
        {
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
    ],
};
