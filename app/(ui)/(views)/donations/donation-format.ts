const euroFormat = new Intl.NumberFormat("fr-FR", {style: "currency", currency: "EUR"});
const wholeEuroFormat = new Intl.NumberFormat("fr-FR", {style: "currency", currency: "EUR", maximumFractionDigits: 0});

/** « 8,67 € », toujours avec deux décimales. */
export function formatEuros(amount: number): string {
    return euroFormat.format(amount);
}

/** « 2 € » pour un montant entier, « 2,50 € » sinon. */
export function formatDonationEuros(amount: number): string {
    return Number.isInteger(amount) ? wholeEuroFormat.format(amount) : euroFormat.format(amount);
}
