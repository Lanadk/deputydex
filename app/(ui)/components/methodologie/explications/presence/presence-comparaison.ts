import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import {
    F_COMPARAISON,
    F_DEPUTE_COMMISSION,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_TAUX,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    jours,
    VALIDATION,
    COMMUNES,
    EN_JOURS,
    SANS_DELEGATION,
    SEANCES_SANS_VOTE,
    PAS_L_AGENDA,
    CENSURE,
    GOUVERNEMENT,
    REUNIONS,
    BORNE_BASSE,
    CIRCONSCRIPTION,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";

export const PRESENCE_COMPARAISON: ExplicationGraphique = {
    id: "presence-comparaison",
    theme: "presence",
    forme: "Barres",
    validation: VALIDATION,
    titre: TITRES_GRAPHIQUES["presence-comparaison"],
    regles: [REGLES_PRESENCE.jourAttendu, REGLES_PRESENCE.preuveDePresence, REGLES_PRESENCE.seancesSansVote, REGLES_PRESENCE.leTaux, REGLES_PRESENCE.ordresDeGrandeur],
    montre: "Ce député est-il plus ou moins présent que son groupe et que l'ensemble de l'Assemblée ?",
    elements: [
        { nom: "Présence", definition: "Jours présents parmi les jours attendus." },
        { nom: "En séance", definition: "La même chose, sur les seuls jours de séance avec scrutin." },
        { nom: "En commission", definition: "Réunions où il est présent, parmi celles de ses organes." },
        { nom: "Excusé", definition: "Réunions où il est noté excusé." },
        { nom: "Scrutins", definition: "Votes en personne parmi les scrutins où il pouvait voter." },
    ],
    etapes: [
        ...COMMUNES,
        {
            titre: "Diviser",
            texte: "Jours présents parmi les jours attendus : c'est le taux du député.",
            code: { fichier: CALCUL_SQL.deputePresence, passage: "taux" },
            figure: jours("taux"),
        },
        {
            titre: "Comparer",
            texte: "Pour un groupe ou l'Assemblée, on additionne les jours de tous avant de diviser.",
            code: { fichier: CALCUL_SQL.groupePresence, passage: "taux" },
            figure: jours("taux"),
        },
    ],
    choix: [
        {
            question: "Pourquoi pas la moyenne des taux individuels ?",
            reponse: "Un député arrivé depuis un mois pèserait autant qu'un député présent depuis le début. En additionnant les jours, chacun pèse selon le temps pendant lequel il était attendu.",
        },
        SEANCES_SANS_VOTE,
        SANS_DELEGATION,
        PAS_L_AGENDA,
        EN_JOURS,
        {
            question: "Dans quel groupe est compté un député qui en change ?",
            reponse: "Dans chacun, pour la période où il y siégeait : le groupe retenu est celui du jour.",
        },
        CENSURE,
        GOUVERNEMENT,
        REUNIONS,
    ],
    limites: [BORNE_BASSE, CIRCONSCRIPTION, "Une barre « excusé » haute n'est pas une absence injustifiée."],
    formules: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION, F_DEPUTE_SCRUTINS, F_COMPARAISON],
};
