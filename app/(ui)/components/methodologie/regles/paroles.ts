import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";

export const REGLES_PAROLES = {
    parolesRetenues: {
        id: "paroles-retenues",
        title: "Quelles paroles comptent ?",
        resume: "Ce que le compte rendu fait dire à un orateur en séance publique, hors interruptions et présidence de séance.",
        regles: [
            "Les paragraphes qui se suivent d'un même orateur, dans le même chapitre d'un débat, font une prise de parole.",
            "L'Assemblée ne publie pas le temps de parole : nous comptons des prises de parole et des mots.",
        ],
    },
    camp: {
        id: "camp-d-un-orateur",
        title: "À quel camp revient une parole ?",
        resume: "Au Gouvernement si le compte rendu donne à l'orateur une qualité de ministre, sinon au groupe du député ce jour-là.",
        regles: [
            "La qualité imprimée vaut pour toute la séance.",
            "Un député qui change de groupe compte dans chacun, selon la date de la séance. Un groupe qui change de nom apparaît sous chacun de ses noms.",
            "Les personnes invitées et les orateurs sans groupe ce jour-là sont rangés dans « autres ».",
        ],
    },
} satisfies Record<string, MethodologieFiche>;
