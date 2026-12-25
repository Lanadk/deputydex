import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";
import { F_DEPUTE_SCORE } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";
import { REGLES_SCORE } from "@/app/(ui)/components/methodologie/regles/score";

export const SCORE_D_ACTIVITE: ExplicationGraphique = {
    id: "score-d-activite",
    theme: "score",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["score-d-activite"],
    regles: [REGLES_SCORE.themes, REGLES_SCORE.quiEstClasse, REGLES_SCORE.ceQueLeScoreNeDitPas],
    montre: "Sur chaque type d'activité, quelle part des députés ce député devance-t-il ?",
    elements: [
        { nom: "Une barre", definition: "Un thème d'activité, noté sur 100." },
        { nom: "Le nombre sur 100", definition: "La part des députés classés qu'il devance sur ce thème." },
        { nom: "La valeur", definition: "Ce qui a été mesuré : un pourcentage, ou un nombre par mois ou par an." },
    ],
    etapes: [
        etape("Compter les votes attendus et exprimés", "Votes solennels et scrutins ordinaires sont comptés séparément. Les délégations comptent.",
            CALCUL_SQL.scoreValeurs, "attendus-et-exprimes", cases("36 votes exprimés sur 40 attendus : 90 %.", [36, "strong", "exprimés"], [4, "missing", "non exprimés"], [2, "struck", "non-votants statutaires"])),
        etape("Mesurer les huit thèmes", "Les votes et la commission sont des taux. Le reste est rapporté à la durée du mandat.",
            CALCUL_SQL.scoreValeurs, "valeurs-par-theme", barres("12 amendements en 24 mois de mandat : 0,5 par mois.", [["Amendements", 12, "strong"], ["Mois de mandat", 24, "neutral"]])),
        etape("Classer sur chaque thème", "On compte les députés qu'il fait strictement mieux que, parmi ceux qui atteignent le minimum du thème.",
            CALCUL_SQL.scoreThemes, "classement-du-theme", cases("Il devance 8 des 10 autres députés : 80 sur 100.", [8, "strong", "devancés"], [2, "missing", "non devancés"])),
        etape("Faire la moyenne pondérée", "Chaque thème pèse selon son poids. Un thème non compté redistribue son poids aux autres.",
            CALCUL_SQL.score, "moyenne-ponderee", barres("Poids 20, 20 et 10 : la moyenne vaut 76.", [["Votes solennels", 80, "neutral"], ["Scrutins ordinaires", 90, "neutral"], ["Rapports", 40, "neutral"], ["Moyenne", 76, "strong"]])),
        etape("Ramener sur 100", "La moyenne est à son tour classée : le score est la part des députés qu'elle dépasse.",
            CALCUL_SQL.score, "rang-sur-cent", cases("Il devance 9 des 12 autres députés classés : 75.", [9, "strong", "devancés"], [3, "missing", "non devancés"])),
    ],
    choix: [
        { question: "Pourquoi des rangs plutôt que les valeurs ?", reponse: "Comparer des rangs permet d'additionner des activités sans commune mesure, comme des votes et des rapports." },
        { question: "Pourquoi exiger la moitié du poids ?", reponse: "Sur trop peu de thèmes, le score ne décrirait qu'une petite partie de l'activité.", cle: { valeur: "50 %", legende: "du poids total doit être couvert pour avoir un score" } },
        { question: "Les poids sont-ils définitifs ?", reponse: "Non. Ils sont provisoires, et vous pouvez choisir les vôtres sur la page Classement." },
    ],
    limites: [
        "Le score compte des actes, il ne juge ni leur qualité ni les positions défendues.",
        "Le travail en circonscription est invisible.",
        "Sur un thème, tous les députés sans aucune activité ont 0.",
    ],
    formules: [F_DEPUTE_SCORE],
};
