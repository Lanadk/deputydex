export interface QuestionsTotalEntity {
    nb_questions: number;
    nb_qg: number;
    nb_qosd: number;
    nb_qe: number;
    nb_auteurs: number;
}

export interface QuestionsGroupeEntity {
    groupe_code: string;
    nb_auteurs: number;
    nb_questions: number;
    nb_qg: number;
    nb_qosd: number;
    nb_qe: number;
    nb_repondues: number;
    nb_qe_repondues: number;
    nb_mots_questions_ecrites: number;
    nb_mots_reponses_ecrites: number;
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
    nb_repondues: number;
    questions_par_mois: number;
}

export interface DeputeQuestionsTotalEntity {
    nb_questions: number;
    nb_qg: number;
    nb_qosd: number;
    nb_qe: number;
}

export interface DeputeQuestionsMensuellesEntity {
    questions_par_mois: number;
}
