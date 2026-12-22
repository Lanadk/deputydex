import { professionAffichee } from "@/app/domains/deputes/depute-profession";

describe("professionAffichee", () => {
    it("retire le code de catégorie en tête", () => {
        expect(professionAffichee("(34) - Avocat")).toBe("Avocat");
        expect(professionAffichee("(52)-Cadre")).toBe("Cadre");
    });

    it("laisse intact un libellé sans code, y compris avec des parenthèses ailleurs", () => {
        expect(professionAffichee("Avocat (barreau de Paris)")).toBe("Avocat (barreau de Paris)");
    });

    it("renvoie null quand il ne reste rien", () => {
        expect(professionAffichee(null)).toBeNull();
        expect(professionAffichee("")).toBeNull();
        expect(professionAffichee("(34) - ")).toBeNull();
    });
});