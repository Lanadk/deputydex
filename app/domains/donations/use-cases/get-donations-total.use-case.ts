import {isErr, ok, Result} from "@/app/_shared/result-pattern/result";
import {fromRepository} from "@/app/_shared/result-pattern/app-error";
import type {DonationsTotalDTO} from "@/app/domains/donations/dto/donations-total.dto";
import {mapEntityToDonationsTotalDTO} from "@/app/domains/donations/mappers/donations-total.mapper";
import type {IDonationsTotalRepository} from "@/app/domains/donations/repositories/IDonationsTotalRepository";

export async function getDonationsTotalUseCase(
    repository: IDonationsTotalRepository
): Promise<Result<DonationsTotalDTO, "DB_ERROR">> {
    const result = await fromRepository(() => repository.getTotalReceived());
    if (isErr(result)) return result;

    return ok(mapEntityToDonationsTotalDTO(result.data));
}