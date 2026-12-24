import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";

import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { QuestionItemDTO, ThemeQuestionsDTO } from "@/app/domains/questions/dto/questions-liste.dto";

import type { TypeQuestion } from "@/app/domains/questions/question-type";

export interface IQuestionsGateway {
    getQuestions(legislature: number): Promise<QuestionsDTO>;
    getQuestionsSuivi(legislature: number): Promise<QuestionsSuiviDTO>;
    getDeputeQuestions(uid: string, legislature: number): Promise<DeputeQuestionsDTO>;
    getQuestionsListe(legislature: number, params: { q: string; type: string; theme: string; groupe: string; reponse: string; page: number }): Promise<PaginatedResult<QuestionItemDTO>>;
    getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemDTO[]>;
    getThemesQuestions(legislature: number, type: TypeQuestion): Promise<ThemeQuestionsDTO[]>;
}
