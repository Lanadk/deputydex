import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import type { MesuresMethodologieDTO } from "@/app/domains/datasets/dto/mesures-methodologie.dto";
import type { MesuresLegislatureEntity } from "@/app/domains/datasets/entities/mesures-methodologie.entity";
import { toMesuresMethodologieDTO } from "@/app/domains/datasets/mappers/mesures-methodologie.mapper";
import type { IMesuresMethodologieRepository } from "@/app/domains/datasets/repositories/IMesuresMethodologieRepository";

export const sortMesures = (mesures: MesuresLegislatureEntity[]): MesuresLegislatureEntity[] =>
    [...mesures].sort((a, b) => a.legislature - b.legislature);

export async function getMesuresMethodologieUseCase(
    repository: IMesuresMethodologieRepository,
): Promise<Result<MesuresMethodologieDTO, "DB_ERROR">> {
    const result = await fromRepository(() => Promise.all([repository.getMesures(), repository.getSeuilsScore()]));
    if (isErr(result)) return result;
    const [mesures, seuils] = result.data;

    return ok(toMesuresMethodologieDTO(sortMesures(mesures), seuils));
}
