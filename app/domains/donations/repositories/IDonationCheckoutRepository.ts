import type {DonationCheckoutInput} from "@/app/domains/donations/donation-checkout-input";
import type {DonationCheckoutEntity} from "@/app/domains/donations/entities/donation-checkout.entity";

export interface IDonationCheckoutRepository {
    /** Ouvre une page de paiement pour ce don. Lève si le prestataire est injoignable ou refuse la demande. */
    createCheckout(input: DonationCheckoutInput): Promise<DonationCheckoutEntity>;
}
