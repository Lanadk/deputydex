import { cibleRetour, reprendrePile, suivreNavigation } from "@/app/(ui)/components/navigation/back-navigation";

describe("cibleRetour", () => {
    it("nomme la page d'où l'on vient", () => {
        expect(cibleRetour("/deputes/PA1", "/scrutins/VT1")).toEqual({ href: "/scrutins/VT1", label: "Scrutin" });
        expect(cibleRetour("/deputes/PA1", "/")).toEqual({ href: "/", label: "Accueil" });
    });

    it.each([
        ["/deputes/PA1", "/deputes", "Députés"],
        ["/groupes/RN/deputes", "/groupes/RN", "Groupe"],
        ["/debats/question/Q1", "/debats", "Débats publics"],
        ["/statistics/chiffres-cles/amendements", "/statistics/chiffres-cles", "Chiffres clés"],
    ])("sans page précédente, %s remonte vers %s", (pathname, href, label) => {
        expect(cibleRetour(pathname, null)).toEqual({ href, label });
    });

    it.each(["/", "/deputes", "/statistics", "/component-library", "/inconnue"])("aucun retour sur %s", (pathname) => {
        expect(cibleRetour(pathname, "/scrutins")).toBeNull();
    });
});

describe("suivreNavigation", () => {
    it("retire la page quittée au retour du navigateur", () => {
        expect(suivreNavigation(["/deputes", "/deputes/PA1"], "/deputes", true)).toEqual(["/deputes"]);
    });

    it("un lien vers une page déjà vue l'ajoute", () => {
        expect(suivreNavigation(["/deputes", "/deputes/PA1"], "/deputes", false)).toEqual(["/deputes", "/deputes/PA1", "/deputes"]);
    });

    it("ne compte pas deux fois la même page", () => {
        expect(suivreNavigation(["/deputes"], "/deputes", false)).toEqual(["/deputes"]);
    });
});

describe("reprendrePile", () => {
    const pile = ["/groupes", "/groupes/RN"];

    it("garde la pile au rechargement", () => {
        expect(reprendrePile(pile, "/groupes/RN", "reload", null)).toEqual(pile);
    });

    it("la prolonge sur un lien à chargement complet", () => {
        expect(reprendrePile(pile, "/groupes/RN/deputes", "navigate", "/groupes/RN")).toEqual([...pile, "/groupes/RN/deputes"]);
    });

    it("repart de zéro en arrivant de l'extérieur", () => {
        expect(reprendrePile(pile, "/deputes/PA1", "navigate", null)).toEqual(["/deputes/PA1"]);
    });
});