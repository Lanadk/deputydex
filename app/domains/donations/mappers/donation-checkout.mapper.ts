import type {DonationCheckoutEntity} from "@/app/domains/donations/entities/donation-checkout.entity";
import type {DonationCheckoutDTO} from "@/app/domains/donations/dto/donation-checkout.dto";

export function mapEntityToDonationCheckoutDTO(entity: DonationCheckoutEntity): DonationCheckoutDTO {
    return {url: entity.url};
}
