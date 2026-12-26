import { REGLES_PAROLES } from "@/app/(ui)/components/methodologie/regles/paroles";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const PAROLE_DES_ORATEURS: ExplicationGraphique = {
    id: "parole-des-orateurs",
    theme: "travail",
    forme: "Tableau",
    titre: TITRES_GRAPHIQUES["parole-des-orateurs"],
    regles: [REGLES_PAROLES.parolesRetenues, REGLES_PAROLES.camp],
    montre: "Quels orateurs prennent le plus la parole en séance ?",
    elements: [
        { nom: "Prises de parole", definition: "Le nombre de fois où l'orateur a pris la parole." },
        { nom: "Mots", definition: "Les mots qu'il a prononcés." },
    ],
    etapes: [
        etape("Écarter les séances d'une autre législature", "Chaque séance compte dans sa législature, même rangée dans l'archive d'une autre.",
            CALCUL_SQL.debats, "seance-de-la-legislature", cases("10 séances d'une archive.", [9, "strong", "de la législature"], [1, "struck", "d'une autre"])),
        etape("Réunir en prises de parole", "Les paragraphes qui se suivent d'un même orateur n'en font qu'une.",
            CALCUL_SQL.debatsOrateurs, "prises-de-parole", cases("12 paragraphes, 4 prises de parole.", [4, "strong", "prises de parole"])),
        etape("Attribuer à un camp", "Un orateur qui a changé de camp a une ligne pour chacun.",
            CALCUL_SQL.debatsOrateurs, "camp", cases("Un député devient ministre.", [7, "strong", "comme député"], [5, "neutral", "au Gouvernement"])),
    ],
    choix: [
        { question: "Pourquoi garder les ministres et les invités ?", reponse: "Ils parlent dans l'hémicycle. Le filtre par camp permet de ne regarder que les députés d'un groupe." },
    ],
    limites: [
        "Les rapporteurs et les ministres arrivent en tête par fonction.",
        "Le nombre de paroles ne dit rien de leur contenu ni de leur effet.",
    ],
    formules: [],
};
