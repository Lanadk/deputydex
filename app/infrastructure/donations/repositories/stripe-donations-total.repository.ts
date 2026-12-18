import type {DonationsTotalEntity} from "@/app/domains/donations/entities/donations-total.entity";
import type {IDonationsTotalRepository} from "@/app/domains/donations/repositories/IDonationsTotalRepository";

const STRIPE_CHARGES_URL = "https://api.stripe.com/v1/charges";
const PAGE_SIZE = 100;
const MAX_PAGES = 50;

type StripeCharge = {id: string; amount: number; amount_refunded: number; paid: boolean; currency: string};
type StripeChargePage = {data: StripeCharge[]; has_more: boolean};

function isChargePage(value: unknown): value is StripeChargePage {
    return typeof value === "object" && value !== null && Array.isArray((value as {data?: unknown}).data);
}

/** Additionne les paiements réussis en euros, remboursements déduits. */
export const stripeDonationsTotalRepository: IDonationsTotalRepository = {
    async getTotalReceived(): Promise<DonationsTotalEntity> {
        const secretKey = process.env.STRIPE_SECRET_KEY;
        if (!secretKey) throw new Error("STRIPE_SECRET_KEY n'est pas défini", {cause: "STRIPE_SECRET_KEY"});

        let totalCents = 0;
        let startingAfter: string | undefined;
        for (let page = 0; page < MAX_PAGES; page++) {
            const params = new URLSearchParams({limit: String(PAGE_SIZE)});
            if (startingAfter) params.set("starting_after", startingAfter);

            const response = await fetch(`${STRIPE_CHARGES_URL}?${params}`, {
                headers: {Authorization: `Bearer ${secretKey}`},
            });
            if (!response.ok) {
                throw new Error(`Stripe a refusé la lecture des paiements (HTTP ${response.status})`, {cause: response.status});
            }
            const body: unknown = await response.json();
            if (!isChargePage(body)) throw new Error("Réponse Stripe inattendue", {cause: body});

            for (const charge of body.data) {
                if (charge.paid && charge.currency === "eur") totalCents += charge.amount - charge.amount_refunded;
            }
            const last = body.data[body.data.length - 1];
            if (!body.has_more || !last) break;
            startingAfter = last.id;
        }
        return {totalCents};
    },
};