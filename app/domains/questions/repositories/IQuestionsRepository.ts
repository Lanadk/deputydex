import { QuestionsDeputeEntity, QuestionsThemeEntity, QuestionsTotalEntity } from "@/app/domains/questions/entities/questions.entity";

export interface IQuestionsRepository {
    getTotal(legislature: number): Promise<QuestionsTotalEntity | null>;
    /** Les thèmes de rang 1 à `limite`. */
    getThemes(legislature: number, limite: number): Promise<QuestionsThemeEntity[]>;
    /** Les députés classés sur les questions par le score d'activité. */
    getDeputes(legislature: number): Promise<QuestionsDeputeEntity[]>;
}
