import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IAmendementsRepository } from "@/app/domains/amendements/repositories/IAmendementsRepository";
import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { AmendementsDTO, CosignatureDTO, IssuesAmendementsDTO, ParRole } from "@/app/domains/amendements/dto/amendements.dto";
import {
    mapEntityToAmendementsDeputeDTO,
    mapEntityToAmendementsDossierDTO,
    mapEntityToAmendementsGroupeDTO,
    mapEntityToAmendementsTotalDTO,
    mapEntityToCosignatureDTO,
} from "@/app/domains/amendements/mappers/amendements.mapper";

/** Le plus de dépôts d'abord, puis le plus d'adoptés. */
export function sortParDepots<T extends IssuesAmendementsDTO>(lignes: readonly T[]): T[] {
    return [...lignes].sort((a, b) => b.deposes - a.deposes || b.adoptes - a.adoptes);
}

/** Les premières lignes selon une mesure, de la plus forte à la plus faible. */
export function premiersPar<T extends IssuesAmendementsDTO>(lignes: readonly T[], mesure: keyof IssuesAmendementsDTO, nombre: number): T[] {
    return [...lignes].sort((a, b) => b[mesure] - a[mesure]).slice(0, nombre);
}

/** Ordre de l'hémicycle, de gauche à droite. */
export function sortGroupes<T extends { groupeCode: string | null }>(groupes: readonly T[]): T[] {
    return [...groupes].sort((a, b) => compareGroupesGaucheDroite(a.groupeCode ?? "", b.groupeCode ?? ""));
}

export function sortCosignatures(paires: readonly CosignatureDTO[]): CosignatureDTO[] {
    return [...paires].sort((a, b) => b.part - a.part || b.amendements - a.amendements);
}

function parRole<E extends { en_rapporteur: boolean }, D extends IssuesAmendementsDTO>(lignes: E[], map: (e: E) => D): ParRole<D> {
    const role = (rapporteur: boolean) => sortParDepots(lignes.filter((l) => l.en_rapporteur === rapporteur).map(map));
    return { enSonNom: role(false), rapporteurs: role(true) };
}

/** Amendements d'une législature : issues, groupes, députés, dossiers et co-signatures. */
export async function getAmendementsUseCase(
    repository: IAmendementsRepository,
    legislature: number
): Promise<Result<AmendementsDTO, "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getTotal(legislature),
        repository.getGroupes(legislature),
        repository.getDeputes(legislature),
        repository.getDossiers(legislature),
        repository.getCosignatures(legislature),
    ]));
    if (isErr(read)) return read;
    const [total, groupes, deputes, dossiers, cosignatures] = read.data;

    const parGroupe = parRole(groupes, mapEntityToAmendementsGroupeDTO);

    return ok({
        legislature,
        total: total ? mapEntityToAmendementsTotalDTO(total) : null,
        groupes: {
            enSonNom: sortGroupes(parGroupe.enSonNom),
            rapporteurs: sortGroupes(parGroupe.rapporteurs),
        },
        deputes: parRole(deputes, mapEntityToAmendementsDeputeDTO),
        dossiers: sortParDepots(dossiers.map(mapEntityToAmendementsDossierDTO)),
        cosignatures: sortCosignatures(cosignatures.map(mapEntityToCosignatureDTO)),
    });
}
