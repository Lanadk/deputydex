import { QuestionsMinistereEntity, QuestionsReponsesEntity } from "@/app/domains/questions/entities/questions-reponses.entity";
import { QuestionsMinistereDTO, QuestionsReponsesDTO } from "@/app/domains/questions/dto/questions-reponses.dto";

const jour = (date: Date) => date.toISOString().slice(0, 10);

export function mapEntityToQuestionsReponsesDTO(entity: QuestionsReponsesEntity): QuestionsReponsesDTO {
    return {
        dateReference: jour(entity.date_reference),
        ecrites: entity.nb_qe,
        repondues: entity.nb_repondues,
        enAttente: entity.nb_en_attente,
        closes: entity.nb_closes,
        enAttente2Mois: entity.nb_attente_2_mois,
        delaiMedianJours: entity.delai_median_jours,
        delais: {
            unMois: entity.nb_delai_1_mois,
            deuxMois: entity.nb_delai_2_mois,
            quatreMois: entity.nb_delai_4_mois,
            sixMois: entity.nb_delai_6_mois,
            douzeMois: entity.nb_delai_12_mois,
            plus: entity.nb_delai_plus,
        },
    };
}

export function mapEntityToQuestionsMinistereDTO(entity: QuestionsMinistereEntity): QuestionsMinistereDTO {
    return {
        ministere: entity.ministere,
        questions: entity.nb_questions,
        repondues: entity.nb_repondues,
        tauxReponse: entity.taux_reponse,
        delaiMedianJours: entity.delai_median_jours,
        premiereQuestion: entity.premiere_question && jour(entity.premiere_question),
        derniereQuestion: entity.derniere_question && jour(entity.derniere_question),
    };
}
