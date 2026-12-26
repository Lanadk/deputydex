import { REGLES_QUESTIONS } from "@/app/(ui)/components/methodologie/regles/questions";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const QUESTIONS_PAR_MINISTERE: ExplicationGraphique = {
    id: "questions-par-ministere",
    theme: "travail",
    forme: "Tableau",
    titre: TITRES_GRAPHIQUES["questions-par-ministere"],
    regles: [REGLES_QUESTIONS.suiviDesReponses],
    montre: "Quels ministères sont interrogés, et lesquels répondent ?",
    elements: [
        { nom: "Avec réponse", definition: "La part des questions écrites adressées à ce ministère qui ont une réponse." },
        { nom: "Délai médian", definition: "Sur les questions répondues." },
    ],
    etapes: [
        etape("Réunir les graphies d'un même ministère", "Deux intitulés qui ne diffèrent que par les majuscules ou les espaces n'en font qu'un.",
            CALCUL_SQL.questionsMinisteres, "meme-ministere", cases("9 questions à un même ministère.", [5, "strong", "Ville et logement"], [4, "neutral", "Ville et Logement"])),
        etape("Compter les réponses et le délai", "Questions, réponses, part répondue et délai médian, sous la graphie la plus fréquente.",
            CALCUL_SQL.questionsMinisteres, "taux-par-ministere", cases("6 réponses sur 9 : 66,7 %.", [6, "strong", "répondues"], [3, "missing", "sans réponse"])),
    ],
    choix: [
        { question: "Pourquoi ne pas suivre un portefeuille d'un gouvernement à l'autre ?", reponse: "Les portefeuilles fusionnent et se séparent : les rapprocher demanderait des choix que la source ne fait pas." },
    ],
    limites: [
        "Un ministère récent a eu moins de temps pour répondre.",
        "La part répondue d'un ministère disparu ne montera plus.",
    ],
    formules: [],
};
