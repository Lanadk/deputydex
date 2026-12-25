import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { F_DEPUTE_TAUX_MOIS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    jours,
    VALIDATION,
    COMMUNES,
    EN_JOURS,
    SANS_DELEGATION,
    SEANCES_SANS_VOTE,
    PAS_L_AGENDA,
    GOUVERNEMENT,
    REUNIONS,
    BORNE_BASSE,
    CIRCONSCRIPTION,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";

export const PRESENCE_PAR_MOIS: ExplicationGraphique = {
    id: "presence-par-mois",
    theme: "presence",
    forme: "Courbes",
    validation: VALIDATION,
    titre: TITRES_GRAPHIQUES["presence-par-mois"],
    regles: [REGLES_PRESENCE.jourAttendu, REGLES_PRESENCE.preuveDePresence, REGLES_PRESENCE.seancesSansVote, REGLES_PRESENCE.leTaux],
    montre: "Chaque mois, à quelle part des jours attendus a-t-il été présent ?",
    elements: [{ nom: "Un point", definition: "Jours présents parmi les jours attendus du mois. 50 % : un jour attendu sur deux." }],
    etapes: [
        ...COMMUNES,
        {
            titre: "Diviser, mois par mois",
            texte: "Un mois sans jour attendu, comme en vacances, n'a pas de point.",
            code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "taux-par-mois" },
            figure: jours("taux"),
        },
    ],
    choix: [SEANCES_SANS_VOTE, SANS_DELEGATION, PAS_L_AGENDA, EN_JOURS, GOUVERNEMENT, REUNIONS],
    limites: [BORNE_BASSE, "Avec deux ou trois jours attendus, un seul jour fait varier beaucoup le mois.", CIRCONSCRIPTION],
    formules: [F_DEPUTE_TAUX_MOIS],
};
