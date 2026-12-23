import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";

export interface IQuestionsGateway {
    getQuestions(legislature: number): Promise<QuestionsDTO>;
    getDeputeQuestions(uid: string, legislature: number): Promise<DeputeQuestionsDTO>;
}
