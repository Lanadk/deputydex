import {
    AmendementsDeputeEntity,
    AmendementsDossierEntity,
    AmendementsGroupeEntity,
    AmendementsTotalEntity,
    CosignatureEntity,
    IssuesAmendementsEntity,
} from "@/app/domains/amendements/entities/amendements.entity";
import {
    AmendementsDeputeDTO,
    AmendementsDossierDTO,
    AmendementsGroupeDTO,
    AmendementsTotalDTO,
    CosignatureDTO,
    IssuesAmendementsDTO,
} from "@/app/domains/amendements/dto/amendements.dto";

function mapIssues(entity: IssuesAmendementsEntity): IssuesAmendementsDTO {
    return {
        deposes: entity.nb_deposes,
        adoptes: entity.nb_adoptes,
        rejetes: entity.nb_rejetes,
        tombes: entity.nb_tombes,
        nonSoutenus: entity.nb_non_soutenus,
        retires: entity.nb_retires,
        irrecevables: entity.nb_irrecevables,
        enCours: entity.nb_en_cours,
        tauxAdoption: entity.taux_adoption,
    };
}

export function mapEntityToAmendementsTotalDTO(entity: AmendementsTotalEntity): AmendementsTotalDTO {
    return {
        ...mapIssues(entity),
        parDeputes: entity.nb_par_deputes,
        parRapporteurs: entity.nb_par_rapporteurs,
        parGouvernement: entity.nb_par_gouvernement,
        tauxAdoptionDeputes: entity.taux_adoption_deputes,
        tauxAdoptionRapporteurs: entity.taux_adoption_rapporteurs,
        tauxAdoptionGouvernement: entity.taux_adoption_gouvernement,
    };
}

export function mapEntityToAmendementsGroupeDTO(entity: AmendementsGroupeEntity): AmendementsGroupeDTO {
    return { ...mapIssues(entity), groupeUid: entity.groupe_uid, groupeCode: entity.groupe_code };
}

export function mapEntityToAmendementsDeputeDTO(entity: AmendementsDeputeEntity): AmendementsDeputeDTO {
    return { ...mapIssues(entity), uid: entity.uid, prenom: entity.prenom, nom: entity.nom, groupeCode: entity.groupe_code };
}

export function mapEntityToAmendementsDossierDTO(entity: AmendementsDossierEntity): AmendementsDossierDTO {
    return { ...mapIssues(entity), dossierUid: entity.dossier_uid, titre: entity.dossier_titre };
}

export function mapEntityToCosignatureDTO(entity: CosignatureEntity): CosignatureDTO {
    return {
        groupeCode: entity.groupe_code,
        cosignataireCode: entity.cosignataire_code,
        amendements: entity.nb_amendements,
        part: entity.part,
    };
}
