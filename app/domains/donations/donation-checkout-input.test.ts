import {
    eurosToCents,
    parseCustomDonationEuros,
    parseDonationCheckoutInput,
} from "@/app/domains/donations/donation-checkout-input";

describe("parseDonationCheckoutInput", () => {
    it("accepte un don ponctuel ou mensuel dans les bornes", () => {
        expect(parseDonationCheckoutInput({frequency: "once", amountCents: 100})).toEqual({
            success: true,
            data: {frequency: "once", amountCents: 100},
        });
        expect(parseDonationCheckoutInput({frequency: "monthly", amountCents: 50000})).toEqual({
            success: true,
            data: {frequency: "monthly", amountCents: 50000},
        });
    });

    it.each([
        ["un corps absent", null],
        ["un corps qui n'est pas un objet", "100"],
        ["une fréquence inconnue", {frequency: "weekly", amountCents: 100}],
        ["une fréquence absente", {amountCents: 100}],
        ["un montant absent", {frequency: "once"}],
        ["un montant en texte", {frequency: "once", amountCents: "100"}],
        ["un montant non entier", {frequency: "once", amountCents: 150.5}],
        ["un montant sous le minimum", {frequency: "once", amountCents: 99}],
        ["un montant négatif", {frequency: "once", amountCents: -100}],
        ["un montant au-dessus du maximum", {frequency: "once", amountCents: 50001}],
    ])("refuse %s", (_label, body) => {
        expect(parseDonationCheckoutInput(body)).toEqual({success: false, error: "INVALID_INPUT"});
    });
});

describe("parseCustomDonationEuros", () => {
    it.each([
        ["3", 3],
        ["2,5", 2.5],
        ["2.50", 2.5],
        [" 10 ", 10],
        ["1", 1],
        ["500", 500],
    ])("lit « %s » comme %s €", (raw, expected) => {
        expect(parseCustomDonationEuros(raw)).toBe(expected);
    });

    it.each(["", "abc", "0", "0,99", "501", "-3", "2,555", "1e2", "3 €"])("refuse « %s »", (raw) => {
        expect(parseCustomDonationEuros(raw)).toBeNull();
    });
});

describe("eurosToCents", () => {
    it("convertit sans erreur d'arrondi", () => {
        expect(eurosToCents(2.5)).toBe(250);
        expect(eurosToCents(1.15)).toBe(115);
        expect(eurosToCents(19.99)).toBe(1999);
    });
});
