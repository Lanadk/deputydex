import {formatDonationEuros, formatEuros} from "@/app/(ui)/(views)/donations/donation-format";

const normalizeSpaces = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

describe("donation-format", () => {
    it("formate les euros à la française, avec deux décimales", () => {
        expect(normalizeSpaces(formatEuros(1.1666))).toBe("1,17 €");
        expect(normalizeSpaces(formatEuros(90))).toBe("90,00 €");
    });

    it("affiche un montant de don entier sans décimales, les autres avec", () => {
        expect(normalizeSpaces(formatDonationEuros(1))).toBe("1 €");
        expect(normalizeSpaces(formatDonationEuros(2))).toBe("2 €");
        expect(normalizeSpaces(formatDonationEuros(2.5))).toBe("2,50 €");
    });
});
