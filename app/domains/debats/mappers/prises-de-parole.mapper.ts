import { PrisesDeParoleCampEntity, PrisesDeParoleOrateurEntity } from "@/app/domains/debats/entities/prises-de-parole.entity";
import { CampParoleDTO, OrateurParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

export function mapEntityToCampParoleDTO(entity: PrisesDeParoleCampEntity): CampParoleDTO {
    return {
        camp: entity.camp,
        orateurs: entity.nb_orateurs,
        prisesDeParole: entity.nb_prises_de_parole,
        mots: entity.nb_mots,
        tempsSecondes: entity.temps_de_parole_secondes,
    };
}

export function mapEntityToOrateurParoleDTO(entity: PrisesDeParoleOrateurEntity): OrateurParoleDTO {
    return {
        key: entity.orateur_key,
        acteurUid: entity.acteur_uid,
        nom: entity.orateur_nom,
        camp: entity.camp,
        prisesDeParole: entity.nb_prises_de_parole,
        mots: entity.nb_mots,
        tempsSecondes: entity.temps_de_parole_secondes,
    };
}
