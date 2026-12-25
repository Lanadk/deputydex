import { REGLES_VOTES } from "@/app/(ui)/components/methodologie/regles/votes";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CALCUL_SQL } from "@/app/domains/datasets/calcul-sql";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cases, etape, VALIDE_8_DECEMBRE } from "@/app/(ui)/components/methodologie/explications/outils";

export const REPARTITION_DES_VOTES: ExplicationGraphique = {
    id: "repartition-des-votes",
    theme: "votes",
    forme: "Anneau",
    titre: TITRES_GRAPHIQUES["repartition-des-votes"],
    regles: [REGLES_VOTES.voteExprime, REGLES_VOTES.motionsDeCensure],
    montre: "Quand ce député apparaît dans un scrutin, quelle position prend-il ?",
    elements: [
        { nom: "Pour, Contre, Abstention", definition: "Ses votes exprimés, en personne ou par délégation." },
        { nom: "Non-votant", definition: "Inscrit au scrutin sans pouvoir ou vouloir exprimer une position." },
    ],
    etapes: [
        etape("Rassembler ses votes", "Tous ses votes enregistrés, regroupés par député et par législature.",
            CALCUL_SQL.deputeVotes, "regroupement", cases("30 votes enregistrés.", [30, "neutral", "vote enregistré"])),
        etape("Compter chaque position", "Chaque vote tombe dans une seule des quatre catégories. L'anneau montre la part de chacune.",
            CALCUL_SQL.deputeVotes, "votes-par-position", cases("18 pour, 8 contre, 3 abstentions, 1 non-votant.", [18, "strong", "pour"], [8, "second", "contre"], [3, "third", "abstentions"], [1, "neutral", "non-votant"])),
    ],
    choix: [
        { question: "Pourquoi les motions de censure sont-elles comptées ici ?", reponse: "L'anneau répartit les votes enregistrés. Elles sont retirées du taux de participation, où leur absence de vote « contre » fausserait le résultat." },
    ],
    limites: [
        "Les absences ne figurent pas : l'Assemblée ne liste que les votants et les non-votants déclarés.",
        "Un vote par délégation est compté comme les autres.",
    ],
    formules: [],
    validation: VALIDE_8_DECEMBRE,
};
