import type {DonationsTotalEntity} from "@/app/domains/donations/entities/donations-total.entity";
import type {DonationsTotalDTO} from "@/app/domains/donations/dto/donations-total.dto";

export function mapEntityToDonationsTotalDTO(entity: DonationsTotalEntity): DonationsTotalDTO {
    return {totalEuros: entity.totalCents / 100};
}