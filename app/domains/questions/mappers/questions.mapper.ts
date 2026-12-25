import { QuestionsDeputeEntity, QuestionsGroupeEntity, QuestionsThemeEntity, QuestionsTotalEntity } from "@/app/domains/questions/entities/questions.entity";
import { QuestionsDeputeDTO, QuestionsGroupeDTO, QuestionsThemeDTO, QuestionsTotalDTO } from "@/app/domains/questions/dto/questions.dto";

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
        reponses: entity.nb_repondues,
        questionsParMois: entity.questions_par_mois,
    };
}

export function mapEntityToQuestionsGroupeDTO(entity: QuestionsGroupeEntity): QuestionsGroupeDTO {
    return {
        groupeCode: entity.groupe_code,
        auteurs: entity.nb_auteurs,
        questions: entity.nb_questions,
        qg: entity.nb_qg,
        qosd: entity.nb_qosd,
        qe: entity.nb_qe,
        reponses: entity.nb_repondues,
        reponsesEcrites: entity.nb_qe_repondues,
        tauxReponseEcrites: entity.nb_qe > 0 ? Math.round((1000 * entity.nb_qe_repondues) / entity.nb_qe) / 10 : null,
        motsQuestionsEcrites: entity.nb_mots_questions_ecrites,
        motsReponsesEcrites: entity.nb_mots_reponses_ecrites,
    };
}
