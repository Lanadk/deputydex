import { professionAffichee } from "@/app/domains/deputes/depute-profession";
import { anDeputeUrl } from "@/app/_shared/utils/assemblee-nationale";
import { normalizeHatvpUrl } from "@/app/domains/deputes/depute-hatvp";
import { DeputeIdentityEntity } from "@/app/domains/deputes/entities/depute-identity.entity";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

/** Âge à la fin d'une législature terminée, à aujourd'hui pour celle en cours. */
function computeAge(dateNaissance: Date | null, finLegislature: Date | null): number | null {
    if (!dateNaissance) return null;
    const reference = finLegislature ?? new Date();
    let age = reference.getFullYear() - dateNaissance.getFullYear();
    const m = reference.getMonth() - dateNaissance.getMonth();
    if (m < 0 || (m === 0 && reference.getDate() < dateNaissance.getDate())) age--;
    return age;
}

export function mapDeputeIdentityEntityToDTO(
    entity: DeputeIdentityEntity,
    legislature: number
): DeputeIdentityDTO {
    return {
        uid: entity.uid,
        prenom: entity.prenom,
        nom: entity.nom,
        civilite: entity.civilite,
        dateNaissance: entity.date_naissance?.toISOString() ?? null,
        age: computeAge(entity.date_naissance, entity.legislature_fin),
        ageFinDeLegislature: entity.legislature_fin != null,
        professionLibelle: professionAffichee(entity.profession_libelle),
        professionCategorie: entity.profession_categorie,
        professionFamille: entity.profession_famille,
        photoUrl: entity.photo_path,
        groupeCode: entity.groupe_code,
        groupeLabel: entity.groupe_label,
        groupeActif: entity.groupe_actif,
        region: entity.region,
        departement: entity.departement,
        numCirco: entity.num_circo,
        legislature,
        lienAN: anDeputeUrl(entity.uid),
        lienHatvp: normalizeHatvpUrl(entity.uri_hatvp),
    };
}
