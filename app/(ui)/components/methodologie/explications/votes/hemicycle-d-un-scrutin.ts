import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const HEMICYCLE_D_UN_SCRUTIN: ExplicationGraphique = {
    id: "hemicycle-d-un-scrutin",
    theme: "votes",
    forme: "Hémicycle",
    titre: TITRES_GRAPHIQUES["hemicycle-d-un-scrutin"],
    regles: [REGLES_VOTES.siegeAuScrutin, REGLES_VOTES.voteExprime],
    montre: "Qui a voté quoi à ce scrutin, et qui n'a pas voté ?",
    elements: [
        { nom: "Un point", definition: "Un siège, avec le député en mandat ce jour-là." },
        { nom: "La couleur", definition: "Sa position au scrutin, ou « absent »." },
        { nom: "La position dans la salle", definition: "Celle du numéro de siège, de la gauche vers la droite." },
    ],
    etapes: [
        etape("Prendre les députés en mandat ce jour-là", "Tous ceux qui avaient pris leurs fonctions à la date du scrutin et n'avaient pas quitté leur mandat, votants ou non.",
            CALCUL_SQL.siegesScrutin, "deputes-en-mandat", cases("40 députés en mandat.", [40, "neutral", "députés en mandat"])),
        etape("Garder un député par siège", "Au jour d'un remplacement, deux mandats se chevauchent : on garde celui qui a voté.",
            CALCUL_SQL.hemicycle, "un-siege-par-numero", cases("39 sièges : un doublon écarté.", [39, "neutral", "un par siège"], [1, "struck", "doublon écarté"])),
        etape("Lire la position de chacun", "Sans vote enregistré, le député est affiché « absent ».",
            CALCUL_SQL.hemicycle, "position-affichee", cases("18 pour, 12 contre, 3 abstentions, 6 absents.", [18, "strong", "pour"], [12, "second", "contre"], [3, "third", "abstention"], [6, "missing", "absents"], [1, "struck", "doublon écarté"])),
        etape("Placer les sièges", "Dans la numérotation de l'Assemblée, les numéros élevés sont à gauche.",
            CALCUL_SQL.hemicycle, "ordre-dans-la-salle", barres("Du numéro le plus élevé au plus petit.", [["À gauche", 577, "neutral", "n° élevés"], ["À droite", 60, "neutral", "petits n°"]])),
    ],
    choix: [
        { question: "Pourquoi montrer aussi ceux qui n'ont pas voté ?", reponse: "Afficher les seuls votants laisserait croire que tous les députés se sont prononcés." },
    ],
    limites: [
        "« Absent » veut dire sans vote enregistré, pas forcément hors de l'hémicycle.",
        "Un vote par délégation est affiché comme un vote en personne.",
        "L'Assemblée ne publie plus le siège d'un député parti : il est placé au siège actuel de sa circonscription ou, à défaut, au milieu de son groupe.",
    ],
    formules: [],
};
