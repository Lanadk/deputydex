import { REGLES_PRESENCE } from "@/app/(ui)/components/methodologie/regles/presence";
import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { F_DEPUTE_SCRUTINS_MOIS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import {
    scrutins,
    VALIDATION,
    VOTES,
    SANS_MOC,
    SANS_DELEGATION,
    CENSURE,
} from "@/app/(ui)/components/methodologie/explications/presence/communs";

export const PARTICIPATION_PAR_MOIS: ExplicationGraphique = {
    id: "participation-par-mois",
    theme: "presence",
    forme: "Courbes",
    validation: VALIDATION,
    titre: TITRES_GRAPHIQUES["participation-par-mois"],
    regles: [REGLES_PRESENCE.troisParticipations, REGLES_VOTES.motionsDeCensure],
    montre: "À quelle part des scrutins publics a-t-il voté en personne, face à son groupe et à l'Assemblée ?",
    elements: [
        { nom: "Ce député", definition: "Ses votes en personne parmi les scrutins où il pouvait voter." },
        { nom: "Son groupe", definition: "La même part, sur tous ses membres." },
        { nom: "Assemblée", definition: "La même part, sur tous les députés." },
    ],
    etapes: [
        VOTES,
        SANS_MOC,
        {
            titre: "Retirer les votes impossibles",
            texte: "Membre du Gouvernement ou président de séance, il ne peut pas voter : ces scrutins sortent du total.",
            code: { fichier: CALCUL_SQL.votesJour, passage: "votes-impossibles" },
            figure: scrutins("possibles"),
        },
        {
            titre: "Diviser, mois par mois",
            texte: "Votes en personne parmi les scrutins restants.",
            code: { fichier: CALCUL_SQL.deputePresenceMensuelle, passage: "participation" },
            figure: scrutins("taux"),
        },
    ],
    choix: [
        {
            question: "Pourquoi ce taux est-il bien inférieur au taux de présence ?",
            reponse: "Être présent un jour ne signifie pas prendre part à chacun des scrutins de ce jour. En {legislature} législature, l'Assemblée est à {participation} de participation pour {presence} de présence (données au {donneesAu}).",
            cle: { valeur: "{participation}", legende: "de participation aux scrutins en {legislature} législature" },
        },
        SANS_DELEGATION,
        CENSURE,
    ],
    limites: ["Un mois avec très peu de scrutins peut faire un pic ou un creux.", "Ne pas voter ne veut pas dire être absent : il peut siéger en commission au même moment."],
    formules: [F_DEPUTE_SCRUTINS_MOIS],
};
