import type {DonationsTotalEntity} from "@/app/domains/donations/entities/donations-total.entity";

export interface IDonationsTotalRepository {
    /** Lève si le prestataire est injoignable ou refuse la demande. */
    getTotalReceived(): Promise<DonationsTotalEntity>;
}