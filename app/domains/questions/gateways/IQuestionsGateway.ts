import type {
    DeputeQuestionsDTO,
    QuestionsDTO,
    QuestionsSuiviDTO,
    QuestionDTO,
    QuestionItemDTO,
    ThemeQuestionsDTO,
} from "@lanadk/deputydex-contracts";

import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";

import type { TypeQuestion } from "@/app/domains/questions/question-type";

export interface IQuestionsGateway {
    getQuestions(legislature: number): Promise<QuestionsDTO>;
    getQuestionsSuivi(legislature: number): Promise<QuestionsSuiviDTO>;
    getDeputeQuestions(uid: string, legislature: number): Promise<DeputeQuestionsDTO>;
    getQuestionsListe(legislature: number, params: { q: string; type: string; theme: string; groupe: string; reponse: string; page: number }): Promise<PaginatedResult<QuestionItemDTO>>;
    getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemDTO[]>;
    getThemesQuestions(legislature: number, type: TypeQuestion): Promise<ThemeQuestionsDTO[]>;
    /** Une question et sa réponse ; `null` si elle n'existe pas. */
    findQuestion(uid: string): Promise<QuestionDTO | null>;
}
