import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { InterventionDebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";

/** Le débat où une intervention a été prononcée. */
export async function getInterventionDebatUseCase(
    repository: IDebatsRepository,
    interventionId: string
): Promise<Result<InterventionDebatDTO, "NOT_FOUND" | "DB_ERROR">> {
    const read = await fromRepository(() => repository.getInterventionDebat(interventionId));
    if (isErr(read)) return read;
    return read.data ? ok({ id: read.data.debat_id, legislature: read.data.legislature }) : err("NOT_FOUND");
}
