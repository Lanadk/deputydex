import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";
import { mapEntityToCampParoleDTO, mapEntityToOrateurParoleDTO } from "@/app/domains/debats/mappers/prises-de-parole.mapper";
import { sortParPrisesDeParole } from "@/app/domains/debats/sort-prises-de-parole";

/** Prises de parole et mots par camp et par orateur : un débat, une séance, la législature ou un de ses types de débat. */
export async function getPrisesDeParoleUseCase(
    repository: IDebatsRepository,
    legislature: number,
    perimetre: string
): Promise<Result<PrisesDeParoleDTO, "NOT_FOUND" | "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getPrisesDeParoleCamps(legislature, perimetre),
        repository.getPrisesDeParoleOrateurs(legislature, perimetre),
    ]));
    if (isErr(read)) return read;
    const [camps, orateurs] = read.data;
    if (camps.length === 0) return err("NOT_FOUND");

    return ok({
        camps: sortParPrisesDeParole(camps.map(mapEntityToCampParoleDTO)),
        orateurs: sortParPrisesDeParole(orateurs.map(mapEntityToOrateurParoleDTO)),
    });
}
