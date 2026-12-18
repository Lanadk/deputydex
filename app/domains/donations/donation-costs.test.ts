import {
    DONATION_COSTS,
    donationsToCoverOneMonth,
    toMonthly,
    totalAnnual,
} from "@/app/domains/donations/donation-costs";

describe("donation-costs", () => {
    it("ramène chaque poste au mois", () => {
        const [domaine, hebergement] = DONATION_COSTS;
        expect(toMonthly(domaine.annualAmount)).toBeCloseTo(14 / 12, 6);
        expect(toMonthly(hebergement!.annualAmount)).toBeCloseTo(7.5, 6);
    });

    it("additionne les postes : 104 € par an, soit 8,67 € par mois", () => {
        expect(totalAnnual(DONATION_COSTS)).toBe(104);
        expect(toMonthly(totalAnnual(DONATION_COSTS))).toBeCloseTo(8.6667, 4);
    });

    it("compte les dons nécessaires pour couvrir un mois, arrondi à l'entier supérieur", () => {
        const monthly = toMonthly(totalAnnual(DONATION_COSTS));
        expect(donationsToCoverOneMonth(monthly, 1)).toBe(9);
        expect(donationsToCoverOneMonth(monthly, 2)).toBe(5);
    });
});
