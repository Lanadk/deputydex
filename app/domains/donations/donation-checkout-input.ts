import {err, ok, Result} from "@/app/_shared/result-pattern/result";

/** Don ponctuel, ou abonnement mensuel sans engagement. */
export const DONATION_FREQUENCIES = ["once", "monthly"] as const;
export type DonationFrequency = (typeof DONATION_FREQUENCIES)[number];

/** Montants proposés d'un clic, en euros. */
export const DONATION_PRESET_AMOUNTS = [1, 2] as const;
export type DonationPresetAmount = (typeof DONATION_PRESET_AMOUNTS)[number];

export const DONATION_MIN_EUROS = 1;
export const DONATION_MAX_EUROS = 500;

export type DonationCheckoutInput = {
    frequency: DonationFrequency;
    amountCents: number;
};

function isFrequency(value: unknown): value is DonationFrequency {
    return DONATION_FREQUENCIES.some((frequency) => frequency === value);
}

function isAmountCentsInRange(value: unknown): value is number {
    return (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= DONATION_MIN_EUROS * 100 &&
        value <= DONATION_MAX_EUROS * 100
    );
}

/** Lit le corps JSON d'une demande de paiement ; tout ce qui n'est pas attendu est refusé. */
export function parseDonationCheckoutInput(body: unknown): Result<DonationCheckoutInput, "INVALID_INPUT"> {
    if (typeof body !== "object" || body === null) return err("INVALID_INPUT");
    const {frequency, amountCents} = body as Record<string, unknown>;
    if (!isFrequency(frequency) || !isAmountCentsInRange(amountCents)) return err("INVALID_INPUT");
    return ok({frequency, amountCents});
}

const CUSTOM_AMOUNT_PATTERN = /^\d+(?:[.,]\d{1,2})?$/;

/**
 * Montant saisi à la main, en euros (« 3 », « 2,5 », « 2.50 ») ; `null` s'il est mal écrit
 * ou hors des bornes autorisées.
 */
export function parseCustomDonationEuros(raw: string): number | null {
    const text = raw.trim().replace(/\s/g, "");
    if (!CUSTOM_AMOUNT_PATTERN.test(text)) return null;
    const euros = Number(text.replace(",", "."));
    return euros >= DONATION_MIN_EUROS && euros <= DONATION_MAX_EUROS ? euros : null;
}

export function eurosToCents(euros: number): number {
    return Math.round(euros * 100);
}
