import { QuestionItemEntity, QuestionsPageEntity, QuestionTexteEntity, ThemeQuestionsEntity } from "@/app/domains/questions/entities/questions-liste.entity";
import { QuestionsListeFilters } from "@/app/domains/questions/filters/questions-liste.filters";

import type { TypeQuestion } from "@/app/domains/questions/question-type";

export interface IQuestionsListeRepository {
    /** Une page des questions, de la plus récente à la plus ancienne. */
    getQuestionsPage(filters: QuestionsListeFilters): Promise<QuestionsPageEntity>;
    getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemEntity[]>;
    /** Les thèmes d'un type de question, avec leur nombre de questions. */
    getThemesParType(legislature: number, type: TypeQuestion): Promise<ThemeQuestionsEntity[]>;
    /** null : question inconnue. */
    getQuestion(uid: string): Promise<(QuestionItemEntity & QuestionTexteEntity) | null>;
    /** null : question inconnue. */
    getTexte(uid: string): Promise<QuestionTexteEntity | null>;
}
