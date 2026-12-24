import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { DebatDetailDTO } from "@/app/domains/debats/dto/debats.dto";
import { mapEntityToDebatDTO } from "@/app/domains/debats/mappers/debats.mapper";
import { getParolesUseCase } from "@/app/domains/debats/use-cases/get-paroles.use-case";

/** Un débat et toutes ses prises de parole. */
export async function getDebatUseCase(
    repository: IDebatsRepository,
    legislature: number,
    debatId: string
): Promise<Result<DebatDetailDTO, "NOT_FOUND" | "DB_ERROR">> {
    const read = await fromRepository(() => repository.getDebat(legislature, debatId));
    if (isErr(read)) return read;
    if (!read.data) return err("NOT_FOUND");
    const paroles = await getParolesUseCase(repository, legislature, debatId);
    if (isErr(paroles)) return paroles;
    return ok({ ...mapEntityToDebatDTO(read.data), paroles: paroles.data });
}
