import { REGLES_PAROLES } from "@/app/(ui)/components/methodologie/regles/paroles";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const MOTS_PAR_CAMP: ExplicationGraphique = {
    id: "mots-par-camp",
    theme: "travail",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["mots-par-camp"],
    regles: [REGLES_PAROLES.parolesRetenues, REGLES_PAROLES.camp],
    montre: "Combien de mots chaque groupe et le Gouvernement ont-ils prononcés en séance ?",
    elements: [
        { nom: "Une barre", definition: "Les mots prononcés par un camp, en milliers." },
    ],
    etapes: [
        etape("Compter les mots", "Les didascalies, comme « (Applaudissements.) », et la ponctuation isolée ne sont pas des mots.",
            CALCUL_SQL.debatsOrateurs, "mots", cases("12 éléments d'un paragraphe.", [9, "strong", "mots"], [2, "struck", "didascalie"], [1, "struck", "ponctuation"])),
        etape("Reconnaître le Gouvernement", "La qualité de ministre imprimée au compte rendu suffit, pour toute la séance.",
            CALCUL_SQL.debatsOrateurs, "qualite-de-gouvernement", cases("10 orateurs d'une séance.", [2, "strong", "ministres"], [8, "neutral", "autres orateurs"])),
        etape("Ranger chaque parole dans un camp", "Le Gouvernement d'abord, sinon le groupe du jour, sinon « autres ».",
            CALCUL_SQL.debatsOrateurs, "camp", cases("10 prises de parole.", [3, "strong", "Gouvernement"], [6, "neutral", "groupes"], [1, "missing", "autres"])),
        etape("Additionner par camp", "Les mots de tous les orateurs du camp, sur la législature ou le type de débat choisi.",
            CALCUL_SQL.debatsCamps, "totaux-par-camp", barres("Exemple en milliers de mots.", [["Gouvernement", 30, "strong"], ["Groupe A", 22, "neutral"], ["Groupe B", 13, "neutral"]])),
    ],
    choix: [
        { question: "Pourquoi des mots plutôt qu'un temps de parole ?", reponse: "L'Assemblée ne publie pas le temps de parole. Le nombre de mots se lit directement dans le compte rendu." },
    ],
    limites: [
        "Un mot n'est pas une durée : le débit varie d'un orateur à l'autre.",
        "Les barres ne sont pas rapportées à la taille des groupes.",
    ],
    formules: [],
};
