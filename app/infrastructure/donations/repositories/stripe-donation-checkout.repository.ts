import {SITE_URL} from "@/app/_shared/seo/seo.config";
import type {DonationCheckoutInput} from "@/app/domains/donations/donation-checkout-input";
import type {DonationCheckoutEntity} from "@/app/domains/donations/entities/donation-checkout.entity";
import type {IDonationCheckoutRepository} from "@/app/domains/donations/repositories/IDonationCheckoutRepository";

const STRIPE_CHECKOUT_SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";

function buildCheckoutParams({frequency, amountCents}: DonationCheckoutInput): URLSearchParams {
    const monthly = frequency === "monthly";
    const params = new URLSearchParams({
        mode: monthly ? "subscription" : "payment",
        locale: "fr",
        success_url: `${SITE_URL}/donations?don=merci`,
        cancel_url: `${SITE_URL}/donations?don=annule`,
        "line_items[0][quantity]": "1",
        "line_items[0][price_data][currency]": "eur",
        "line_items[0][price_data][unit_amount]": String(amountCents),
        "line_items[0][price_data][product_data][name]": monthly ? "Don mensuel à Députédex" : "Don à Députédex",
    });
    if (monthly) params.set("line_items[0][price_data][recurring][interval]", "month");
    else params.set("submit_type", "donate");
    return params;
}

/** Crée une session Stripe Checkout : les moyens de paiement proposés (carte, Apple Pay, PayPal…) se règlent dans le tableau de bord Stripe. */
export const stripeDonationCheckoutRepository: IDonationCheckoutRepository = {
    async createCheckout(input: DonationCheckoutInput): Promise<DonationCheckoutEntity> {
        const secretKey = process.env.STRIPE_SECRET_KEY;
        if (!secretKey) throw new Error("STRIPE_SECRET_KEY n'est pas défini", {cause: "STRIPE_SECRET_KEY"});

        const response = await fetch(STRIPE_CHECKOUT_SESSIONS_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${secretKey}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: buildCheckoutParams(input),
        });
        if (!response.ok) {
            throw new Error(`Stripe a refusé la création de la page de paiement (HTTP ${response.status})`, {cause: response.status});
        }

        const session: unknown = await response.json();
        const url = typeof session === "object" && session !== null ? (session as {url?: unknown}).url : undefined;
        if (typeof url !== "string") throw new Error("Stripe n'a pas renvoyé d'adresse de paiement", {cause: session});
        return {url};
    },
};
