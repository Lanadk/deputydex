export interface QuestionsReponsesEntity {
    date_reference: Date;
    nb_qe: number;
    nb_repondues: number;
    nb_en_attente: number;
    nb_closes: number;
    nb_attente_2_mois: number;
    delai_median_jours: number | null;
    nb_delai_1_mois: number;
    nb_delai_2_mois: number;
    nb_delai_4_mois: number;
    nb_delai_6_mois: number;
    nb_delai_12_mois: number;
    nb_delai_plus: number;
}

export interface QuestionsMinistereEntity {
    ministere: string;
    nb_questions: number;
    nb_repondues: number;
    taux_reponse: number;
    delai_median_jours: number | null;
    premiere_question: Date | null;
    derniere_question: Date | null;
}
