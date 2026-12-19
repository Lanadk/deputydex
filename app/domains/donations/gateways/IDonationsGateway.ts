import type {DonationCheckoutInput} from "@/app/domains/donations/donation-checkout-input";
import type {DonationCheckoutDTO} from "@/app/domains/donations/dto/donation-checkout.dto";
import type {DonationsTotalDTO} from "@/app/domains/donations/dto/donations-total.dto";

export interface IDonationsGateway {
    createCheckout(input: DonationCheckoutInput): Promise<DonationCheckoutDTO>;
    getTotal(): Promise<DonationsTotalDTO>;
}