import { QuestionsDeputeEntity, QuestionsThemeEntity, QuestionsTotalEntity } from "@/app/domains/questions/entities/questions.entity";
import { QuestionsDeputeDTO, QuestionsThemeDTO, QuestionsTotalDTO } from "@/app/domains/questions/dto/questions.dto";

export function mapEntityToQuestionsTotalDTO(entity: QuestionsTotalEntity): QuestionsTotalDTO {
    return {
        questions: entity.nb_questions,
        qg: entity.nb_qg,
        qosd: entity.nb_qosd,
        qe: entity.nb_qe,
        auteurs: entity.nb_auteurs,
    };
}

export function mapEntityToQuestionsThemeDTO(entity: QuestionsThemeEntity): QuestionsThemeDTO {
    return { theme: entity.theme, questions: entity.nb_questions, rang: entity.rang };
}

export function mapEntityToQuestionsDeputeDTO(entity: QuestionsDeputeEntity): QuestionsDeputeDTO {
    return {
        uid: entity.uid,
        prenom: entity.prenom,
        nom: entity.nom,
        groupeCode: entity.groupe_code,
        questions: entity.nb_questions,
        questionsParMois: entity.questions_par_mois,
    };
}
