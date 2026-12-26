import { REGLES_QUESTIONS } from "@/app/(ui)/components/methodologie/regles/questions";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const QUESTIONS_PAR_GROUPE: ExplicationGraphique = {
    id: "questions-par-groupe",
    theme: "travail",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["questions-par-groupe"],
    regles: [REGLES_QUESTIONS.groupeDeLaQuestion, REGLES_QUESTIONS.troisTypes],
    montre: "Quel groupe interroge le plus le Gouvernement ?",
    elements: [
        { nom: "Une barre", definition: "Les questions posées par les membres d'un groupe sur la législature." },
    ],
    etapes: [
        etape("Lire le groupe de la question", "L'Assemblée attache un groupe à chaque question : c'est celui que nous retenons.",
            CALCUL_SQL.questionsGroupes, "groupe-de-la-source", cases("20 questions.", [12, "strong", "groupe A"], [8, "neutral", "groupe B"])),
        etape("Compter par groupe", "Les questions, leurs auteurs et les réponses reçues. Les mots ne sont comptés que sur les questions écrites.",
            CALCUL_SQL.questionsGroupes, "totaux-par-groupe", barres("Exemple de deux groupes.", [["Groupe A", 12, "strong"], ["Groupe B", 8, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi ne pas diviser par le nombre de membres ?", reponse: "Le graphique montre un volume. Pour comparer des députés, le classement rapporte les questions aux mois de mandat." },
    ],
    limites: [
        "Un grand groupe pose plus de questions : les barres ne sont pas rapportées à sa taille.",
        "Les non-inscrits ne forment pas un groupe. En 16ᵉ législature, leur total inclut les questions publiées juste après la dissolution.",
    ],
    formules: [],
};
