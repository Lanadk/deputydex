import type { TypeQuestion } from "@/app/domains/questions/question-type";

export interface QuestionItemEntity {
    uid: string;
    type_question: TypeQuestion;
    numero: number | null;
    date: Date | null;
    rubrique: string | null;
    libelle_analyse: string | null;
    ministere_abrege: string | null;
    acteur_uid: string | null;
    prenom: string | null;
    nom: string | null;
    date_reponse: Date | null;
    repondue: boolean;
}

export interface QuestionTexteEntity {
    texte_question: string | null;
    texte_reponse: string | null;
}

export interface QuestionsPageEntity {
    rows: QuestionItemEntity[];
    total: number;
}
