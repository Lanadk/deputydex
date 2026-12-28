import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { F_DEPUTE_SOURCES } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    jours,
    PRESENTS,
    SANS_DELEGATION,
    REUNIONS,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";
import { LIMITES_GRAPHIQUES } from "@/app/domains/datasets/references/limites-graphiques";

export const JOURS_DE_PRESENCE_PAR_SOURCE: ExplicationGraphique = {
    id: "jours-de-presence-par-source",
    theme: "presence",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["jours-de-presence-par-source"],
    regles: [REGLES_PRESENCE.preuveDePresence],
    montre: "Qu'est-ce qui atteste sa présence : ses votes, ses prises de parole, ses réunions ?",
    elements: [
        { nom: "Tous jours de présence", definition: "Jours avec au moins une trace, comptés une fois." },
        { nom: "Avec un vote", definition: "Au moins un vote en personne, censures comprises." },
        { nom: "Avec une prise de parole", definition: "Parole, interruption ou présidence de séance." },
        { nom: "En commission", definition: "Présent à une réunion, membre de l'organe ou non." },
    ],
    etapes: [
        PRESENTS,
        {
            titre: "Ranger par source",
            texte: "Un même jour peut entrer dans plusieurs sources : leur somme dépasse le total.",
            code: { fichier: CALCUL_SQL.deputePresence, passage: "par-source" },
            figure: jours("sources"),
        },
    ],
    choix: [
        {
            question: "Pourquoi compter les réunions d'organes dont il n'est pas membre ?",
            reponse: "Sa présence est attestée : elle entre dans le volume, mais pas dans le taux de présence en commission.",
        },
        SANS_DELEGATION,
        REUNIONS,
    ],
    limites: LIMITES_GRAPHIQUES["jours-de-presence-par-source"],
    formules: [F_DEPUTE_SOURCES],
};
