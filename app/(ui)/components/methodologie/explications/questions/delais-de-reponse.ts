import { REGLES_QUESTIONS } from "@/app/(ui)/components/methodologie/regles/questions";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const DELAIS_DE_REPONSE: ExplicationGraphique = {
    id: "delais-de-reponse",
    theme: "travail",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["delais-de-reponse"],
    regles: [REGLES_QUESTIONS.suiviDesReponses],
    montre: "En combien de temps le Gouvernement répond-il aux questions écrites ?",
    elements: [
        { nom: "Une barre", definition: "Les questions écrites ayant reçu une réponse dans ce délai après leur dépôt." },
    ],
    etapes: [
        etape("Fixer la date de référence", "La dernière date connue parmi les questions, dépôt ou réponse.",
            CALCUL_SQL.questionsReponses, "date-de-reference", cases("Une date par législature.", [1, "strong", "date de référence"])),
        etape("Ranger les questions écrites", "Répondues, en attente, ou closes sans réponse.",
            CALCUL_SQL.questionsReponses, "etat-des-questions", cases("40 questions écrites.", [26, "strong", "répondues"], [10, "neutral", "en attente"], [4, "struck", "closes"])),
        etape("Mesurer les délais", "Du dépôt à la réponse. Le délai médian coupe les questions répondues en deux moitiés égales.",
            CALCUL_SQL.questionsReponses, "delais-de-reponse", barres("26 réponses, par délai.", [["1 mois au plus", 2, "neutral"], ["1 à 2 mois", 4, "neutral"], ["2 à 4 mois", 10, "strong"], ["Plus de 4 mois", 10, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi un délai médian plutôt qu'une moyenne ?", reponse: "Quelques réponses très tardives tireraient la moyenne. La médiane dit ce que vit la question du milieu." },
    ],
    limites: [
        "Le délai médian ne porte que sur les questions qui ont reçu une réponse.",
        "Sur une législature en cours, les questions récentes n'ont pas encore eu le temps d'en recevoir.",
    ],
    formules: [],
};
