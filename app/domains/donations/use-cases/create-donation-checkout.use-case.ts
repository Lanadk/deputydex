import {isErr, ok, Result} from "@/app/_shared/result-pattern/result";
import {fromRepository} from "@/app/_shared/result-pattern/app-error";
import type {DonationCheckoutInput} from "@/app/domains/donations/donation-checkout-input";
import type {DonationCheckoutDTO} from "@/app/domains/donations/dto/donation-checkout.dto";
import {mapEntityToDonationCheckoutDTO} from "@/app/domains/donations/mappers/donation-checkout.mapper";
import type {IDonationCheckoutRepository} from "@/app/domains/donations/repositories/IDonationCheckoutRepository";

export async function createDonationCheckoutUseCase(
    repository: IDonationCheckoutRepository,
    input: DonationCheckoutInput
): Promise<Result<DonationCheckoutDTO, "DB_ERROR">> {
    const result = await fromRepository(() => repository.createCheckout(input));
    if (isErr(result)) return result;

    return ok(mapEntityToDonationCheckoutDTO(result.data));
}
