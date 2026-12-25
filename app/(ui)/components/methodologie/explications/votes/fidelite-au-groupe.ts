import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cases, etape, VALIDE_8_DECEMBRE } from "@/app/(ui)/components/methodologie/explications/outils";

export const FIDELITE_AU_GROUPE: ExplicationGraphique = {
    id: "fidelite-au-groupe",
    theme: "votes",
    forme: "Chiffre clé",
    titre: TITRES_GRAPHIQUES["fidelite-au-groupe"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.positionPubliee],
    montre: "Ce député vote-t-il comme la majorité de son groupe ?",
    elements: [
        { nom: "Le pourcentage", definition: "Ses votes identiques à la position majoritaire de son groupe, parmi ses votes exprimés." },
    ],
    etapes: [
        etape("Retrouver la position de son groupe", "Pour chaque scrutin où il a un vote enregistré, on lit la position majoritaire de son groupe ce jour-là.",
            CALCUL_SQL.deputeVotes, "position-du-groupe", cases("30 votes enregistrés.", [30, "neutral", "vote enregistré"])),
        etape("Écarter ce qui ne se compare pas", "Un « non-votant » n'a rien exprimé, et un groupe sans position connue ne donne pas de repère.",
            CALCUL_SQL.deputeVotes, "fidelite", cases("27 votes comparables, 3 écartés.", [27, "neutral", "comparables"], [3, "struck", "écartés"])),
        etape("Diviser", "Votes identiques à son groupe, divisés par les votes comparables.",
            CALCUL_SQL.deputeVotes, "fidelite", cases("24 votes comme son groupe sur 27 : 89 %.", [24, "strong", "comme son groupe"], [3, "missing", "différents"], [3, "struck", "écartés"])),
    ],
    choix: [
        { question: "Pourquoi les absences ne font-elles pas baisser la fidélité ?", reponse: "La fidélité mesure le sens du vote, pas la présence. Ne pas voter n'est ni suivre son groupe ni s'en écarter." },
    ],
    limites: [
        "La position du groupe est celle publiée par l'Assemblée. Elle contredit parfois le décompte des voix : {positionsContredites} des cas en {legislature} législature.",
        "Les votes par délégation et les motions de censure sont comptés.",
        "Un taux élevé peut reposer sur très peu de votes si le député vote rarement.",
        "Voter comme son groupe ne dit rien des convictions, ni des débats internes.",
    ],
    formules: [],
    validation: VALIDE_8_DECEMBRE,
};
