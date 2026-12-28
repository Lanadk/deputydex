import { REGLES_QUESTIONS } from "@/app/domains/datasets/references/regles-questions";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";
import { LIMITES_GRAPHIQUES } from "@/app/domains/datasets/references/limites-graphiques";

export const THEMES_DES_QUESTIONS: ExplicationGraphique = {
    id: "themes-des-questions",
    theme: "travail",
    forme: "Anneau",
    titre: TITRES_GRAPHIQUES["themes-des-questions"],
    regles: [REGLES_QUESTIONS.rubrique, REGLES_QUESTIONS.troisTypes],
    montre: "Sur quels sujets les députés interrogent-ils le Gouvernement ?",
    elements: [
        { nom: "Une part", definition: "Les questions d'un thème, parmi les questions qui ont un thème." },
        { nom: "Autres thèmes", definition: "Tous les thèmes après les sept premiers, réunis." },
    ],
    etapes: [
        etape("Garder les questions qui ont un thème", "Le thème est la rubrique de l'Assemblée. Les rares questions sans rubrique sont écartées.",
            CALCUL_SQL.questionsThemes, "questions-avec-rubrique", cases("50 questions, dont 1 sans rubrique.", [49, "neutral", "avec un thème"], [1, "struck", "sans rubrique"])),
        etape("Compter et classer", "Les questions de chaque thème, tous types confondus. À égalité, l'ordre alphabétique départage.",
            CALCUL_SQL.questionsThemes, "compte-par-theme", barres("Exemple de trois thèmes.", [["santé", 18, "strong"], ["agriculture", 11, "neutral"], ["logement", 7, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi la rubrique plutôt que le ministère ?", reponse: "Le nom des ministères change à chaque gouvernement. La rubrique se compare sur toute la législature." },
    ],
    limites: LIMITES_GRAPHIQUES["themes-des-questions"],
    formules: [],
};
