import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { TypeQuestion } from "@/app/domains/questions/question-type";

export interface QuestionItemDTO {
    uid: string;
    type: TypeQuestion;
    numero: number | null;
    /** AAAA-MM-JJ : dépôt de la question, à défaut réponse. */
    date: string | null;
    rubrique: string | null;
    sujet: string | null;
    ministere: string | null;
    auteurUid: string | null;
    auteur: string | null;
    auteurPhoto: string | null;
    groupeCode: string | null;
    dateReponse: string | null;
    repondue: boolean;
}

export interface ThemeQuestionsDTO {
    theme: string;
    questions: number;
}

export interface QuestionDTO extends QuestionItemDTO {
    echange: ParoleDTO[];
}

export interface QuestionTexteDTO {
    /** null pour une question au Gouvernement : posée à l'oral, elle est dans le compte rendu. */
    question: string | null;
    reponse: string | null;
}
