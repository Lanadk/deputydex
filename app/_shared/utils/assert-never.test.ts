import { assertNever } from "@/app/_shared/utils/assert-never";

describe("assertNever", () => {
    it("lève une erreur qui nomme le cas reçu", () => {
        expect(() => assertNever("inconnu" as never)).toThrow('Cas non traité : "inconnu"');
    });
});
