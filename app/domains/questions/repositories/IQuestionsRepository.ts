import {
    DeputeQuestionsRangEntity,
    DeputeQuestionsTotalEntity,
    QuestionsDeputeEntity,
    QuestionsThemeEntity,
    QuestionsTotalEntity,
} from "@/app/domains/questions/entities/questions.entity";

export interface IQuestionsRepository {
    getTotal(legislature: number): Promise<QuestionsTotalEntity | null>;
    getThemes(legislature: number): Promise<QuestionsThemeEntity[]>;
    /** Les députés classés sur les questions par le score d'activité. */
    getDeputes(legislature: number): Promise<QuestionsDeputeEntity[]>;
    /** null : le député n'a posé aucune question. */
    getDeputeTotal(uid: string, legislature: number): Promise<DeputeQuestionsTotalEntity | null>;
    getDeputeThemes(uid: string, legislature: number): Promise<QuestionsThemeEntity[]>;
    /** null : le député n'est pas classé. */
    getDeputeRang(uid: string, legislature: number): Promise<DeputeQuestionsRangEntity | null>;
}
