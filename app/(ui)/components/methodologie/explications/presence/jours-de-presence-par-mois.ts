import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { F_DEPUTE_JOURS_MOIS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    jours,
    VALIDATION,
    PRESENTS,
    EN_JOURS,
    SANS_DELEGATION,
    REUNIONS,
    BORNE_BASSE,
    CIRCONSCRIPTION,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";

export const JOURS_DE_PRESENCE_PAR_MOIS: ExplicationGraphique = {
    id: "jours-de-presence-par-mois",
    theme: "presence",
    forme: "Barres",
    validation: VALIDATION,
    titre: TITRES_GRAPHIQUES["jours-de-presence-par-mois"],
    regles: [REGLES_PRESENCE.preuveDePresence],
    montre: "Combien de jours par mois les données gardent-elles une trace de sa présence ?",
    elements: [{ nom: "Une barre", definition: "Jours du mois avec au moins une trace, qu'il ait été attendu ou non." }],
    etapes: [
        PRESENTS,
        {
            titre: "Compter chaque jour une fois",
            texte: "Voter, parler et siéger en commission le même jour compte pour un seul jour.",
            code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "jours-de-presence" },
            figure: jours("presents"),
        },
    ],
    choix: [
        {
            question: "Pourquoi un volume en plus du taux ?",
            reponse: "Le taux ignore les jours où il n'était pas attendu. Le volume les garde : une prise de parole un jour de questions au Gouvernement compte.",
        },
        SANS_DELEGATION,
        EN_JOURS,
        REUNIONS,
    ],
    limites: [BORNE_BASSE, "Un mois court ou de vacances donne une petite barre.", CIRCONSCRIPTION],
    formules: [F_DEPUTE_JOURS_MOIS],
};
