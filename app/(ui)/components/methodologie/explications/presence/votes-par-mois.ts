import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { REGLES_VOTES } from "@/app/domains/datasets/references/regles-votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import {
    scrutins,
    VOTES,
    SANS_MOC,
    CENSURE,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";
import { LIMITES_GRAPHIQUES } from "@/app/domains/datasets/references/limites-graphiques";

export const VOTES_PAR_MOIS: ExplicationGraphique = {
    id: "votes-par-mois",
    theme: "presence",
    forme: "Barres",
    titre: TITRES_GRAPHIQUES["votes-par-mois"],
    regles: [REGLES_PRESENCE.troisParticipations, REGLES_VOTES.motionsDeCensure],
    montre: "Combien de fois a-t-il voté chaque mois, lui-même ou par délégation ?",
    elements: [
        { nom: "En personne", definition: "Pour, contre ou abstention, émis par le député." },
        { nom: "Par délégation", definition: "Émis en son nom par un collègue." },
    ],
    etapes: [
        { ...VOTES, figure: scrutins("delegations") },
        { ...SANS_MOC, code: { fichier: CALCUL_SQL.votesJour, passage: "votes-hors-censure" } },
        {
            titre: "Additionner par mois",
            texte: "Les deux compteurs sont additionnés sur le mois civil.",
            code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "votes-par-mois" },
            figure: scrutins("delegations"),
        },
    ],
    choix: [
        {
            question: "Pourquoi montrer les délégations ici ?",
            reponse: "Elles indiquent que sa position a été exprimée, non qu'il était présent. Deux couleurs les distinguent.",
        },
        CENSURE,
    ],
    limites: LIMITES_GRAPHIQUES["votes-par-mois"],
    formules: [],
};
