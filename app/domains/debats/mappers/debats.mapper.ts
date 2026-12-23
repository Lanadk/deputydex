import { toISODateOnly } from "@/app/_shared/utils/date";
import { DebatEntity, ParagrapheEntity } from "@/app/domains/debats/entities/debats.entity";
import { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

export function mapEntityToDebatDTO(entity: DebatEntity): DebatDTO {
    return {
        id: entity.debat_id,
        jour: toISODateOnly(entity.jour) ?? "",
        titre: entity.titre,
        paragraphes: entity.prises_de_parole,
        orateurs: entity.orateurs,
    };
}

export function mapEntityToParoleDTO(entity: ParagrapheEntity): ParoleDTO {
    return {
        id: entity.id,
        acteurUid: entity.acteur_uid,
        orateur: entity.orateurs_libelle,
        texte: entity.texte,
    };
}
