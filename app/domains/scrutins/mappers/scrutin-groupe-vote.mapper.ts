import { ScrutinGroupeVoteEntity } from "@/app/domains/scrutins/entities/scrutin-groupe-vote.entity";
import { ScrutinGroupeVoteDTO } from "@/app/domains/scrutins/dto/scrutin-groupe-vote.dto";
import { groupPositionLabel } from "@/app/domains/votes/vote-position";

export function mapScrutinGroupeVoteEntityToDTO(entity: ScrutinGroupeVoteEntity): ScrutinGroupeVoteDTO {
    const { pour, contre, abstentions } = entity;
    return {
        groupeCode: entity.groupe_code,
        groupeLabel: entity.groupe_label ?? entity.groupe_code,
        nombreMembres: entity.nombre_membres,
        pour: pour ?? 0,
        contre: contre ?? 0,
        abstentions: abstentions ?? 0,
        nonVotants: entity.non_votants ?? 0,
        positionMajoritaire: entity.position_majoritaire,
        positionMajoritaireLabel: groupPositionLabel(entity.position_majoritaire, (pour ?? 0) + (contre ?? 0) + (abstentions ?? 0)),
    };
}

export function mapScrutinGroupeVotesEntitiesToDTOs(entities: ScrutinGroupeVoteEntity[]): ScrutinGroupeVoteDTO[] {
    return entities.map(mapScrutinGroupeVoteEntityToDTO);
}
