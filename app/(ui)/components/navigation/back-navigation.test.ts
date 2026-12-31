import { getBackTarget, restoreStack, trackNavigation } from "@/app/(ui)/components/navigation/back-navigation";

describe("page d'un dossier", () => {
    it("revient à la page d'où l'on vient, sinon à la liste des dossiers", () => {
        expect(getBackTarget("/dossiers/D1", "/amendements/AM1")).toEqual({ href: "/amendements/AM1", label: "Amendement" });
        expect(getBackTarget("/dossiers/D1", null)).toEqual({ href: "/dossiers", label: "Dossiers" });
    });
});

describe("cibleRetour", () => {
    it("nomme la page d'où l'on vient", () => {
        expect(getBackTarget("/deputes/PA1", "/scrutins/VT1")).toEqual({ href: "/scrutins/VT1", label: "Scrutin" });
        expect(getBackTarget("/deputes/PA1", "/")).toEqual({ href: "/", label: "Accueil" });
    });

    it.each([
        ["/deputes/PA1", "/deputes", "Députés"],
        ["/groupes/RN/deputes", "/groupes/RN", "Groupe"],
        ["/debats/question/Q1", "/debats", "Débats publics"],
        ["/amendements/AM1", "/amendements", "Amendements"],
        ["/statistics/chiffres-cles/amendements", "/statistics/chiffres-cles", "Chiffres clés"],
    ])("sans page précédente, %s remonte vers %s", (pathname, href, label) => {
        expect(getBackTarget(pathname, null)).toEqual({ href, label });
    });

    it.each(["/", "/deputes", "/statistics", "/inconnue"])("aucun retour sur %s", (pathname) => {
        expect(getBackTarget(pathname, "/scrutins")).toBeNull();
    });
});

describe("suivreNavigation", () => {
    it("retire la page quittée au retour du navigateur", () => {
        expect(trackNavigation(["/deputes", "/deputes/PA1"], "/deputes", true)).toEqual(["/deputes"]);
    });

    it("un lien vers une page déjà vue l'ajoute", () => {
        expect(trackNavigation(["/deputes", "/deputes/PA1"], "/deputes", false)).toEqual(["/deputes", "/deputes/PA1", "/deputes"]);
    });

    it("ne compte pas deux fois la même page", () => {
        expect(trackNavigation(["/deputes"], "/deputes", false)).toEqual(["/deputes"]);
    });
});

describe("reprendrePile", () => {
    const stack = ["/groupes", "/groupes/RN"];

    it("garde la pile au rechargement", () => {
        expect(restoreStack(stack, "/groupes/RN", "reload", null)).toEqual(stack);
    });

    it("la prolonge sur un lien à chargement complet", () => {
        expect(restoreStack(stack, "/groupes/RN/deputes", "navigate", "/groupes/RN")).toEqual([...stack, "/groupes/RN/deputes"]);
    });

    it("repart de zéro en arrivant de l'extérieur", () => {
        expect(restoreStack(stack, "/deputes/PA1", "navigate", null)).toEqual(["/deputes/PA1"]);
    });

    it("une page de méthode ramène à la bibliothèque, ou à la fiche d'où l'on vient", () => {
        expect(getBackTarget("/methodologie/graphiques/presence-par-mois", null)).toEqual({ href: "/methodologie", label: "Méthodologie" });
        expect(getBackTarget("/methodologie/graphiques/presence-par-mois", "/deputes/PA1")).toEqual({ href: "/deputes/PA1", label: "Député" });
    });
});
