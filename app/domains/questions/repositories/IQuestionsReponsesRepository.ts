import { QuestionsMinistereEntity, QuestionsReponsesEntity } from "@/app/domains/questions/entities/questions-reponses.entity";

export interface IQuestionsReponsesRepository {
    /** null : aucune question écrite sur la législature. */
    getReponses(legislature: number): Promise<QuestionsReponsesEntity | null>;
    getMinisteres(legislature: number): Promise<QuestionsMinistereEntity[]>;
}
