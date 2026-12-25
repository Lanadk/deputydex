import type { MethodologieTheme } from "@/app/(ui)/components/methodologie/methodologie.types";

/** Les rayons de la bibliothèque, dans leur ordre d'affichage. */
export const METHODOLOGIE_THEMES: MethodologieTheme[] = [
    {
        id: "presence",
        title: "Présence et activité",
        enBref: "Il n'existe pas de taux de présence officiel. Nous comptons les jours où un député était attendu, puis ceux où les données publiques gardent une trace de sa présence.",
        couleur: "--chart-1",
    },
    {
        id: "votes",
        title: "Votes et positions",
        enBref: "Ce que chaque député a voté, scrutin par scrutin, et ce qu'on peut en déduire.",
        couleur: "--chart-2",
    },
    {
        id: "groupes",
        title: "Groupes politiques",
        enBref: "Comment les groupes votent : entre eux, et les uns par rapport aux autres.",
        couleur: "--chart-4",
    },
    {
        id: "travail",
        title: "Travail parlementaire",
        enBref: "Les amendements déposés et les questions posées au Gouvernement.",
        couleur: "--chart-6",
    },
    {
        id: "composition",
        title: "Composition de l'Assemblée",
        enBref: "Qui siège : âge, parité, professions, effectifs des groupes.",
        couleur: "--chart-8",
    },
    {
        id: "remuneration",
        title: "Rémunération",
        enBref: "Une estimation brute à partir du barème officiel. Ce n'est pas un bulletin de paie : l'Assemblée ne publie pas les sommes réellement versées à chacun.",
        couleur: "--chart-3",
    },
    {
        id: "score",
        title: "Score d'activité",
        enBref: "Le score est un rang ramené sur 100, pas une note : 80 signifie que ce député devance 80 % des députés classés de la législature.",
        couleur: "--chart-5",
    },
];
