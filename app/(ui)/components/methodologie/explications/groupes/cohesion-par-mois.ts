import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const COHESION_PAR_MOIS: ExplicationGraphique = {
    id: "cohesion-par-mois",
    theme: "groupes",
    forme: "Courbes",
    titre: TITRES_GRAPHIQUES["cohesion-par-mois"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.scrutinsDeCohesion],
    montre: "Les membres d'un groupe votent-ils ensemble, et cela change-t-il dans le temps ?",
    elements: [
        { nom: "Une courbe", definition: "Un groupe ; un bouton la masque ou la remet." },
        { nom: "Un point", definition: "Sur un mois, la part moyenne des votants qui suivent la position majoritaire de leur groupe." },
    ],
    etapes: [
        etape("Choisir les scrutins", "Les scrutins publics de l'Assemblée où au moins 5 membres du groupe ont voté.",
            CALCUL_SQL.cohesionMensuelle, "scrutins-retenus", cases("8 scrutins dans le mois, 2 avec moins de 5 votants.", [6, "strong", "retenus"], [2, "struck", "moins de 5 votants"])),
        etape("Mesurer chaque scrutin", "Les voix de la position la plus fréquente, divisées par tous les votants du groupe.",
            CALCUL_SQL.cohesionMensuelle, "part-alignee", barres("40 voix sur 50 dans la position majoritaire : 80 %.", [["Pour", 40, "strong"], ["Contre", 6, "second"], ["Abstention", 4, "third"]])),
        etape("Faire la moyenne du mois", "Chaque scrutin compte autant, qu'il ait réuni 5 ou 50 membres.",
            CALCUL_SQL.cohesionMensuelle, "moyenne-mensuelle", barres("Trois scrutins à 80, 100 et 60 % : le mois vaut 80 %.", [["Scrutin 1", 80, "neutral", "80 %"], ["Scrutin 2", 100, "neutral", "100 %"], ["Scrutin 3", 60, "neutral", "60 %"], ["Le mois", 80, "strong", "80 %"]])),
    ],
    choix: [
        { question: "Pourquoi au moins 5 votants ?", reponse: "Avec très peu de votants, le chiffre n'est pas significatif : un votant seul est toujours aligné à 100 %." },
        { question: "Pourquoi garder les mois où il y a peu de scrutins ?", reponse: "Un scrutin serré isolé est un événement réel, non une anomalie à écarter." },
    ],
    limites: [
        "Avec trois positions possibles, le chiffre ne peut pas descendre sous 33 %.",
        "Les absents ne comptent pas : un groupe peu présent peut paraître très uni.",
    ],
    formules: [],
    validation: "Validé le 11 décembre 2026 par des tests automatiques et des contrôles sur la base",
};
