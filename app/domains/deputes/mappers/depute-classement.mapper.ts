import { DeputeClassementEntity } from "@/app/domains/deputes/entities/score-classement.entity";
import { DeputeClassementLigneDTO } from "@/app/domains/deputes/dto/score-classement.dto";

export function mapEntityToDeputeClassementLigneDTO(entity: DeputeClassementEntity): DeputeClassementLigneDTO {
    return {
        uid: entity.uid,
        prenom: entity.prenom,
        nom: entity.nom,
        photoPath: entity.photo_path,
        groupeCode: entity.groupe_code,
        groupeLabel: entity.groupe_label,
        score: entity.score,
        rang: entity.rang,
        valeur: entity.valeur,
    };
}
