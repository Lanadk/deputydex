import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { barres, cases, etape } from "@/app/(ui)/components/methodologie/explications/outils";

export const CALENDRIER_ACTIVITE: ExplicationGraphique = {
    id: "calendrier-activite",
    theme: "presence",
    forme: "Calendrier",
    titre: TITRES_GRAPHIQUES["calendrier-activite"],
    regles: [REGLES_VOTES.activiteDuJour],
    montre: "Quels jours ce député a-t-il voté, déposé ou co-signé des amendements ?",
    elements: [
        { nom: "Une case", definition: "Un jour." },
        { nom: "La couleur", definition: "Le nombre d'actions enregistrées ce jour-là, en quatre niveaux." },
    ],
    etapes: [
        etape("Compter ses votes du jour", "Un « non-votant » n'est pas compté comme une activité.",
            CALCUL_SQL.calendrier, "votes-du-depute", cases("Les jours où il a voté.", [6, "strong", "avec un vote"], [1, "empty", "sans rien"], [8, "strong", "avec un vote"], [15, "empty", "sans rien"])),
        etape("Ajouter les amendements déposés", "Ceux dont il est l'auteur, à leur date de dépôt.",
            CALCUL_SQL.calendrier, "amendements-deposes", cases("Des jours s'ajoutent, sans vote ce jour-là.", [6, "strong", "avec un vote"], [1, "second", "amendements déposés"], [8, "strong", "avec un vote"], [4, "second", "amendements déposés"], [11, "empty", "sans rien"])),
        etape("Ajouter les amendements co-signés", "Ceux qu'il a signés avec l'auteur, à la même date de dépôt.",
            CALCUL_SQL.calendrier, "amendements-cosignes", cases("Encore quelques jours.", [6, "strong", "avec un vote"], [1, "second", "amendements déposés"], [8, "strong", "avec un vote"], [4, "second", "amendements déposés"], [3, "third", "co-signés seulement"], [8, "empty", "sans rien"])),
        etape("Choisir la couleur", "Le total du jour est rangé dans un niveau : plus il est élevé, plus la case est foncée.",
            CALCUL_SQL.niveauxCalendrier, "niveaux", barres("Le nombre d'actions à partir duquel chaque niveau commence.",
                [["Niveau 1", 1, "strong", "1 à 3"], ["Niveau 2", 4, "strong", "4 à 8"], ["Niveau 3", 9, "strong", "9 à 20"], ["Niveau 4", 21, "strong", "21 et plus"]])),
    ],
    choix: [
        { question: "Pourquoi des niveaux plutôt qu'une couleur proportionnelle ?", reponse: "Un jour à plusieurs centaines d'amendements rendrait tous les autres jours presque invisibles." },
    ],
    limites: [
        "Les prises de parole et les réunions de commission n'y sont pas : une case vide n'est pas une absence.",
        "Un vote par délégation colore la case alors que le député n'était pas là.",
        "La date d'un amendement est celle de son dépôt, pas celle du travail qu'il a demandé.",
    ],
    formules: [],
};
