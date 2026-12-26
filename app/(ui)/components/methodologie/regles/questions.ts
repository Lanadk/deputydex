import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";

export const REGLES_QUESTIONS = {
    troisTypes: {
        id: "types-de-questions",
        title: "De quelles questions parle-t-on ?",
        resume: "Trois types : au Gouvernement et orales sans débat, posées en séance ; écrites, auxquelles le ministère répond par écrit.",
        regles: [
            "Toutes les questions comptent, quelle que soit leur issue : retrait ou fin de mandat compris.",
            "L'Assemblée ne date pas le dépôt des questions au Gouvernement : leur date est celle de la réponse en séance.",
        ],
    },
    groupeDeLaQuestion: {
        id: "groupe-de-la-question",
        title: "À quel groupe revient une question ?",
        resume: "À celui que l'Assemblée attache à la question, comme sur son site.",
        regles: [
            "Une question datée d'après une dissolution est classée « non inscrit » par l'Assemblée, même si son auteur siégeait dans un groupe en la déposant. Nous ne la réattribuons pas.",
            "Un groupe qui change de nom en cours de législature apparaît sous chacun de ses noms.",
        ],
    },
    rubrique: {
        id: "rubrique",
        title: "D'où vient le thème d'une question ?",
        resume: "C'est la rubrique que l'Assemblée lui attribue. Une question sans rubrique n'a pas de thème.",
    },
    suiviDesReponses: {
        id: "suivi-des-reponses",
        title: "Quelles réponses sont suivies ?",
        resume: "Celles des questions écrites : les autres sont posées et répondues en séance.",
        regles: [
            "Une question sans réponse est « close » si l'Assemblée l'a retirée ou clôturée, « en attente » sinon.",
            "Les attentes se mesurent à la dernière date connue des questions, pas au jour où vous lisez.",
        ],
    },
} satisfies Record<string, MethodologieFiche>;
