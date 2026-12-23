import { toISODateOnly } from "@/app/_shared/utils/date";
import { htmlToParagraphs } from "@/app/_shared/utils/string";
import { QuestionItemEntity, QuestionTexteEntity } from "@/app/domains/questions/entities/questions-liste.entity";
import { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";

export function mapEntityToQuestionItemDTO(entity: QuestionItemEntity): QuestionItemDTO {
    return {
        uid: entity.uid,
        type: entity.type_question,
        numero: entity.numero,
        date: toISODateOnly(entity.date),
        rubrique: entity.rubrique,
        sujet: entity.libelle_analyse,
        ministere: entity.ministere_abrege,
        auteurUid: entity.acteur_uid,
        auteur: [entity.prenom, entity.nom].filter(Boolean).join(" ") || null,
        dateReponse: toISODateOnly(entity.date_reponse),
        repondue: entity.repondue,
    };
}

export function mapEntityToQuestionTexteDTO(entity: QuestionTexteEntity): QuestionTexteDTO {
    return {
        question: htmlToParagraphs(entity.texte_question ?? "") || null,
        reponse: htmlToParagraphs(entity.texte_reponse ?? "") || null,
    };
}
