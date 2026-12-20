import type {IDonationsGateway} from "@/app/domains/donations/gateways/IDonationsGateway";
import type {DonationCheckoutDTO} from "@/app/domains/donations/dto/donation-checkout.dto";
import type {DonationsTotalDTO} from "@/app/domains/donations/dto/donations-total.dto";
import {getJson} from "@/app/(ui)/_shared/http/get-json";

export const donationsGateway: IDonationsGateway = {
    async createCheckout(input) {
        const res = await fetch("/api/donations/checkout", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`Failed to create donation checkout (POST /api/donations/checkout → ${res.status})`);
        return (await res.json()) as DonationCheckoutDTO;
    },

    getTotal() {
        return getJson<DonationsTotalDTO>("/api/donations/total", {errorMessage: "Failed to fetch donations total"});
    },
};