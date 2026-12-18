/** Un poste de dépense du site, tel que facturé : au montant annuel. */
export type DonationCost = {
    id: string;
    label: string;
    description: string;
    /** Montant payé pour une année, en euros. */
    annualAmount: number;
};

export const DONATION_COSTS: [DonationCost, ...DonationCost[]] = [
    {
        id: "domaine",
        label: "Nom de domaine",
        description: "L’adresse du site, renouvelée chaque année.",
        annualAmount: 14,
    },
    {
        id: "hebergement",
        label: "Hébergement",
        description: "Serveurs applicatifs",
        annualAmount: 90,
    },
];

export function toMonthly(annualAmount: number): number {
    return annualAmount / 12;
}

export function totalAnnual(costs: readonly DonationCost[]): number {
    return costs.reduce((sum, cost) => sum + cost.annualAmount, 0);
}

/** Nombre de dons mensuels de ce montant qu'il faut pour couvrir les frais d'un mois. */
export function donationsToCoverOneMonth(monthlyCost: number, amount: number): number {
    return Math.ceil(monthlyCost / amount);
}
