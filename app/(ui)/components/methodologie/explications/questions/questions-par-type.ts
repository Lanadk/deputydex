import { REGLES_QUESTIONS } from "@/app/(ui)/components/methodologie/regles/questions";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const QUESTIONS_PAR_TYPE: ExplicationGraphique = {
    id: "questions-par-type",
    theme: "travail",
    forme: "Anneau",
    titre: TITRES_GRAPHIQUES["questions-par-type"],
    regles: [REGLES_QUESTIONS.troisTypes],
    montre: "Combien de questions les députés ont-ils posées, et sous quelle forme ?",
    elements: [
        { nom: "Écrites", definition: "Déposées par écrit, avec une réponse publiée au Journal officiel." },
        { nom: "Au Gouvernement", definition: "Posées en direct dans l'hémicycle." },
        { nom: "Orales sans débat", definition: "Posées en séance, sans débat ensuite." },
    ],
    etapes: [
        etape("Compter par député", "Chaque question compte pour son auteur, dans son type. C'est le chiffre de la fiche d'un député.",
            CALCUL_SQL.questionsDepute, "questions-du-depute", cases("12 questions d'un député.", [9, "strong", "écrites"], [2, "neutral", "au Gouvernement"], [1, "neutral", "orale sans débat"])),
        etape("Additionner pour l'Assemblée", "Les mêmes questions, tous auteurs confondus, sur la législature choisie.",
            CALCUL_SQL.questionsAssemblee, "questions-par-type", barres("Exemple sur 100 questions.", [["Écrites", 87, "strong"], ["Au Gouvernement", 9, "neutral"], ["Orales sans débat", 4, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi compter les questions retirées ?", reponse: "Elles ont été posées : le dépôt est le travail que l'on mesure." },
    ],
    limites: [
        "Le nombre de questions ne dit rien de leur qualité ni de leur effet.",
        "Le reste de l'activité d'un député n'est pas compté ici.",
    ],
    formules: [],
};
