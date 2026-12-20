import { normalizeHatvpUrl } from "@/app/domains/deputes/depute-hatvp";

describe("normalizeHatvpUrl", () => {
    it("garde une URL https", () => {
        expect(normalizeHatvpUrl("https://www.hatvp.fr/fiche-nominative/?declarant=dupont-jean")).toBe(
            "https://www.hatvp.fr/fiche-nominative/?declarant=dupont-jean",
        );
    });

    it("retire les espaces autour", () => {
        expect(normalizeHatvpUrl("  https://www.hatvp.fr/  ")).toBe("https://www.hatvp.fr/");
    });

    it.each([null, undefined, "", "   "])("ignore une valeur vide (%p)", (raw) => {
        expect(normalizeHatvpUrl(raw)).toBeNull();
    });

    it.each(["http://www.hatvp.fr/", "javascript:alert(1)", "www.hatvp.fr", "pas une url"])(
        "ignore ce qui n'est pas une URL https (%s)",
        (raw) => {
            expect(normalizeHatvpUrl(raw)).toBeNull();
        },
    );
});
