import { estMembreDuGouvernement } from "@/app/domains/debats/gouvernement";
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
        principauxOrateurs: (entity.principaux_orateurs ?? []).map((o) => ({
            uid: o.uid,
            nom: o.nom,
            photo: o.photo_path,
            groupeCode: o.groupe_code,
        })),
    };
}

export function mapEntityToParoleDTO(entity: ParagrapheEntity): ParoleDTO {
    const autres = (entity.orateur_uids ?? []).filter((uid) => uid !== entity.acteur_uid);
    return {
        id: entity.id,
        acteurUid: entity.acteur_uid,
        ...(autres.length > 0 && { autresOrateurs: autres }),
        orateur: entity.orateurs_libelle,
        photo: entity.photo_path,
        groupeCode: entity.groupe_code,
        gouvernement: estMembreDuGouvernement(entity.qualite),
        rubrique: entity.rubrique,
        texte: entity.texte,
    };
}
