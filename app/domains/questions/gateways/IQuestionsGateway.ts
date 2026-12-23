import { QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";

export interface IQuestionsGateway {
    getQuestions(legislature: number): Promise<QuestionsDTO>;
}
