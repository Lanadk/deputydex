import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";

export const REGLES_VOTES = {
    voteExprime: {
        id: "vote-exprime",
        title: "Qu'est-ce qu'un vote exprimé ?",
        resume: "Pour, contre ou abstention. Un « non-votant » n'a exprimé aucune position.",
        regles: [
            "Un vote par délégation est compté comme un vote en personne.",
            "L'Assemblée ne liste que les votants et les non-votants déclarés : un absent n'a aucune ligne.",
        ],
    },
    motionsDeCensure: {
        id: "motions-de-censure",
        title: "Comment les motions de censure sont-elles traitées ?",
        resume: "Seuls les votes « pour » y sont enregistrés : ne pas voter ne peut pas s'y distinguer d'être contre.",
        regles: [
            "Elles sortent du total des scrutins : jours attendus, participation, cohésion, proximité entre groupes, score et retenue.",
            "Voter une censure en personne reste une preuve de présence.",
            "La fidélité au groupe les écarte aussi.",
            "La répartition des votes les conserve : elle porte sur les votes enregistrés.",
        ],
    },
    positionRecalculee: {
        id: "position-recalculee",
        title: "Quelle position prête-t-on à un groupe ?",
        resume: "La plus fréquente parmi les votes exprimés de ses membres, recalculée scrutin par scrutin.",
        regles: ["En cas d'égalité, le groupe sort de la comparaison sur ce scrutin."],
        justification: "La position publiée par l'Assemblée vaut « pour » quand aucun membre n'a voté, et contredit parfois le décompte.",
    },
    scrutinsDeFidelite: {
        id: "scrutins-de-fidelite",
        title: "Quels votes comptent pour la fidélité ?",
        resume: "Les scrutins ordinaires et solennels où au moins 5 membres du groupe ont voté.",
        regles: ["Les motions de censure, le Congrès, les égalités et les non-inscrits sont écartés."],
    },
    scrutinsDeCohesion: {
        id: "scrutins-de-cohesion",
        title: "Quels scrutins comptent pour la cohésion ?",
        resume: "Les scrutins publics où au moins 5 membres du groupe ont voté.",
        regles: ["Chaque scrutin compte autant dans la moyenne du mois, qu'il ait réuni 5 ou 50 membres."],
    },
    siegeAuScrutin: {
        id: "siege-au-scrutin",
        title: "Qui siège le jour d'un scrutin ?",
        resume: "Les députés en fonction à la date du scrutin, qu'ils aient voté ou non, y compris ceux partis depuis.",
        regles: [
            "Un seul député par siège : au jour d'un remplacement, on garde celui qui a voté.",
            "Sans vote enregistré, le député est affiché « absent ».",
        ],
    },
    activiteDuJour: {
        id: "activite-du-jour",
        title: "Qu'est-ce qui compte comme une activité ?",
        resume: "Un vote, un amendement déposé ou un amendement co-signé, à sa date.",
        regles: [
            "Un « non-votant » n'est pas compté.",
            "Les prises de parole et les réunions de commission ne sont pas comptées ici.",
        ],
    },
} satisfies Record<string, MethodologieFiche>;
