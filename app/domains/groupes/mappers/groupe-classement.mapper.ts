import { GroupeClassementEntity } from "@/app/domains/groupes/entities/groupe-classement.entity";
import { GroupeClassementLigneDTO } from "@/app/domains/groupes/dto/groupe-classement.dto";

export function mapEntityToGroupeClassementLigneDTO(entity: GroupeClassementEntity): GroupeClassementLigneDTO {
    return {
        code: entity.code,
        label: entity.label,
        score: entity.score,
        rang: entity.rang,
        valeur: entity.valeur,
        nbDeputes: entity.nb_deputes,
    };
}
