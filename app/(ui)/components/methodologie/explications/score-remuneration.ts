import { F_DEPUTE_SCORE } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/score";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";
import { REGLES_REMUNERATION } from "@/app/(ui)/components/methodologie/regles/remuneration";
import { REGLES_SCORE } from "@/app/(ui)/components/methodologie/regles/score";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";

const SCORE: ExplicationGraphique = {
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
            CALCUL_SQL.scoreValeurs, "attendus-et-exprimes", cases("36 votes exprimés sur 40 attendus : 90 %.", [36, "fort", "exprimés"], [4, "manque", "non exprimés"], [2, "efface", "non-votants statutaires"])),
        etape("Mesurer les huit thèmes", "Les votes et la commission sont des taux. Le reste est rapporté à la durée du mandat.",
            CALCUL_SQL.scoreValeurs, "valeurs-par-theme", barres("12 amendements en 24 mois de mandat : 0,5 par mois.", [["Amendements", 12, "fort"], ["Mois de mandat", 24, "neutre"]])),
        etape("Classer sur chaque thème", "On compte les députés qu'il fait strictement mieux que, parmi ceux qui atteignent le minimum du thème.",
            CALCUL_SQL.scoreThemes, "classement-du-theme", cases("Il devance 8 des 10 autres députés : 80 sur 100.", [8, "fort", "devancés"], [2, "manque", "non devancés"])),
        etape("Faire la moyenne pondérée", "Chaque thème pèse selon son poids. Un thème non compté redistribue son poids aux autres.",
            CALCUL_SQL.score, "moyenne-ponderee", barres("Poids 20, 20 et 10 : la moyenne vaut 76.", [["Votes solennels", 80, "neutre"], ["Scrutins ordinaires", 90, "neutre"], ["Rapports", 40, "neutre"], ["Moyenne", 76, "fort"]])),
        etape("Ramener sur 100", "La moyenne est à son tour classée : le score est la part des députés qu'elle dépasse.",
            CALCUL_SQL.score, "rang-sur-cent", cases("Il devance 9 des 12 autres députés classés : 75.", [9, "fort", "devancés"], [3, "manque", "non devancés"])),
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

const REMUNERATION: ExplicationGraphique = {
    id: "remuneration-par-mois",
    theme: "remuneration",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["remuneration-par-mois"],
    regles: [REGLES_REMUNERATION.estimation, REGLES_REMUNERATION.retenue, REGLES_REMUNERATION.simulation],
    montre: "Quelle rémunération brute ce député perçoit-il, mois par mois ?",
    elements: [
        { nom: "Une barre", definition: "Un mois." },
        { nom: "La hauteur", definition: "Le montant brut estimé en euros, retenue déduite." },
    ],
    etapes: [
        etape("Compter les jours de mandat", "De la prise de fonction à la fin du mandat. Un mois incomplet ne compte que ses jours.",
            CALCUL_SQL.remunerationJour, "jours-de-mandat", cases("Mandat commencé le 11 : 20 jours sur 30.", [10, "efface", "hors mandat"], [20, "fort", "jours de mandat"])),
        etape("Repérer les fonctions rémunérées", "Présidence, questure, commission… : chacune ajoute son indemnité, les jours où elle est tenue.",
            CALCUL_SQL.remunerationJour, "indemnites-de-fonction", cases("12 jours sur 30 avec une fonction rémunérée.", [18, "neutre", "sans fonction"], [12, "second", "avec une fonction"])),
        etape("Calculer chaque jour", "Le montant mensuel du barème, divisé par le nombre de jours du mois. La retenue d'une session terminée est déduite de l'indemnité de fonction.",
            CALCUL_SQL.remunerationJour, "montants-du-jour", barres("Un tiers de l'indemnité de fonction retenu.", [["Indemnité de fonction", 900, "neutre", "900 €"], ["Retenue", 300, "second", "− 300 €"], ["Versé", 600, "fort", "600 €"]])),
        etape("Additionner le mois", "La somme des jours du mois donne la barre.",
            CALCUL_SQL.remunerationMensuelle, "somme-du-mois", barres("À 100 € par jour : 3 000 € pour un mois complet, 2 000 € pour 20 jours.", [["Mois complet", 3000, "neutre", "3 000 €"], ["Ce mois", 2000, "fort", "2 000 €"]])),
    ],
    choix: [
        { question: "Pourquoi attendre la fin de la session pour retenir ?", reponse: "En cours de session, le palier n'est que provisoire : quelques scrutins suffisent à le franchir." },
        { question: "Pourquoi compter jour par jour ?", reponse: "Un mandat ou une fonction qui commence en cours de mois est ainsi compté à sa juste durée." },
    ],
    limites: [
        "C'est une estimation à partir du barème, pas un bulletin de paie.",
        "Les frais de mandat et le crédit collaborateurs ne sont pas un salaire : ils ne sont pas comptés.",
        "Les retenues en commission et le plafonnement lié aux mandats locaux ne sont pas pris en compte.",
    ],
    formules: [F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE],
    validation: "Validé le 8 décembre 2026 par des tests automatiques, des contrôles sur la base et le barème de l'Assemblée",
};

export const GRAPHIQUES_SCORE_REMUNERATION = [SCORE, REMUNERATION];
