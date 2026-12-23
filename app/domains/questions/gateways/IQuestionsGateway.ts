import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";

import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";

export interface IQuestionsGateway {
    getQuestions(legislature: number): Promise<QuestionsDTO>;
    getDeputeQuestions(uid: string, legislature: number): Promise<DeputeQuestionsDTO>;
    getQuestionsListe(legislature: number, params: { q: string; type: string; page: number }): Promise<PaginatedResult<QuestionItemDTO>>;
    getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemDTO[]>;
    getQuestionTexte(uid: string): Promise<QuestionTexteDTO>;
}
