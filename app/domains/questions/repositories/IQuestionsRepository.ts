import {
    DeputeQuestionsMensuellesEntity,
    DeputeQuestionsTotalEntity,
    QuestionsDeputeEntity,
    QuestionsGroupeEntity,
    QuestionsThemeEntity,
    QuestionsTotalEntity,
} from "@/app/domains/questions/entities/questions.entity";

export interface IQuestionsRepository {
    getTotal(legislature: number): Promise<QuestionsTotalEntity | null>;
    getThemes(legislature: number): Promise<QuestionsThemeEntity[]>;
    getGroupes(legislature: number): Promise<QuestionsGroupeEntity[]>;
    /** Les députés classés sur les questions par le score d'activité. */
    getDeputes(legislature: number): Promise<QuestionsDeputeEntity[]>;
    /** null : le député n'a posé aucune question. */
    getDeputeTotal(uid: string, legislature: number): Promise<DeputeQuestionsTotalEntity | null>;
    getDeputeThemes(uid: string, legislature: number): Promise<QuestionsThemeEntity[]>;
    /** null : mandat trop court ou présidence de l'Assemblée. */
    getDeputeQuestionsParMois(uid: string, legislature: number): Promise<DeputeQuestionsMensuellesEntity | null>;
}
