import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { REGLES_REMUNERATION } from "@/app/(ui)/components/methodologie/regles/remuneration";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";

export const REMUNERATION_PAR_MOIS: ExplicationGraphique = {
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
            CALCUL_SQL.remunerationJour, "jours-de-mandat", cases("Mandat commencé le 11 : 20 jours sur 30.", [10, "struck", "hors mandat"], [20, "strong", "jours de mandat"])),
        etape("Repérer les fonctions rémunérées", "Présidence, questure, commission… : chacune ajoute son indemnité, les jours où elle est tenue.",
            CALCUL_SQL.remunerationJour, "indemnites-de-fonction", cases("12 jours sur 30 avec une fonction rémunérée.", [18, "neutral", "sans fonction"], [12, "second", "avec une fonction"])),
        etape("Calculer chaque jour", "Le montant mensuel du barème, divisé par le nombre de jours du mois. La retenue d'une session terminée est déduite de l'indemnité de fonction.",
            CALCUL_SQL.remunerationJour, "montants-du-jour", barres("Un tiers de l'indemnité de fonction retenu.", [["Indemnité de fonction", 900, "neutral", "900 €"], ["Retenue", 300, "second", "− 300 €"], ["Versé", 600, "strong", "600 €"]])),
        etape("Additionner le mois", "La somme des jours du mois donne la barre.",
            CALCUL_SQL.remunerationMensuelle, "somme-du-mois", barres("À 100 € par jour : 3 000 € pour un mois complet, 2 000 € pour 20 jours.", [["Mois complet", 3000, "neutral", "3 000 €"], ["Ce mois", 2000, "strong", "2 000 €"]])),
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
