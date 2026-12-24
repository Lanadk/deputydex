export interface QuestionsReponsesDTO {
    /** Date à laquelle les attentes sont mesurées (AAAA-MM-JJ). */
    dateReference: string;
    ecrites: number;
    repondues: number;
    enAttente: number;
    closes: number;
    enAttente2Mois: number;
    delaiMedianJours: number | null;
    delais: { unMois: number; deuxMois: number; quatreMois: number; sixMois: number; douzeMois: number; plus: number };
}

export interface QuestionsMinistereDTO {
    ministere: string;
    questions: number;
    repondues: number;
    /** En pourcentage. */
    tauxReponse: number;
    delaiMedianJours: number | null;
    premiereQuestion: string | null;
    derniereQuestion: string | null;
}

export interface QuestionsSuiviDTO {
    legislature: number;
    reponses: QuestionsReponsesDTO | null;
    ministeres: QuestionsMinistereDTO[];
}
