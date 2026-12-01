import { GroupeVotesBilanEntity } from "@/app/domains/groupes/entities/groupe-votes-bilan.entity";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";

export function mapEntityToGroupeVotesBilanDTO(entity: GroupeVotesBilanEntity): GroupeVotesBilanDTO {
    return {
        groupeCode: entity.groupe_code,
        groupeLabel: entity.groupe_label ?? entity.groupe_code,
        nbScrutins: entity.nb_scrutins,
        nbScrutinsParticipes: entity.nb_scrutins_participes,
        pour: entity.nb_pour,
        contre: entity.nb_contre,
        abstention: entity.nb_abstentions,
        nonVotant: entity.nb_non_votants,
        absent: entity.nb_absents,
    };
}
