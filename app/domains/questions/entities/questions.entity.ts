export interface QuestionsTotalEntity {
    nb_questions: number;
    nb_qg: number;
    nb_qosd: number;
    nb_qe: number;
    nb_auteurs: number;
}

export interface QuestionsThemeEntity {
    theme: string;
    nb_questions: number;
    rang: number;
}

export interface QuestionsDeputeEntity {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupe_code: string | null;
    nb_questions: number;
    questions_par_mois: number;
}

export interface DeputeQuestionsTotalEntity {
    nb_questions: number;
    nb_qg: number;
    nb_qosd: number;
    nb_qe: number;
}

export interface DeputeQuestionsRangEntity {
    rang: number;
    effectif: number;
    questions_par_mois: number;
}
