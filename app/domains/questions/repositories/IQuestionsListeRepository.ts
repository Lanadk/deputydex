import { QuestionItemEntity, QuestionsPageEntity, QuestionTexteEntity } from "@/app/domains/questions/entities/questions-liste.entity";
import { QuestionsListeFilters } from "@/app/domains/questions/filters/questions-liste.filters";

export interface IQuestionsListeRepository {
    /** Une page des questions, de la plus récente à la plus ancienne. */
    getQuestionsPage(filters: QuestionsListeFilters): Promise<QuestionsPageEntity>;
    getDeputeQuestionsListe(uid: string, legislature: number): Promise<QuestionItemEntity[]>;
    /** null : question inconnue. */
    getTexte(uid: string): Promise<QuestionTexteEntity | null>;
}
