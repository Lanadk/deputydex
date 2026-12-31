import { isNavItemActive, NAVITEMS, SITE_LABEL } from "@/app/(ui)/components/sidebar/nav-items";

describe("NAVITEMS", () => {
    it("ordre du menu principal : des personnes vers l'Assemblée, puis le contexte et les analyses", () => {
        expect(NAVITEMS.filter((i) => i.section === "principal").map((i) => i.label)).toEqual([
            "Accueil", "Recherche", "Députés", "Hémicycle", "Groupes", "Scrutins", "Dossiers", "Amendements", "Débats publics", "Législatures", "Classement", "Statistiques",
        ]);
    });

    it("libellé du site accentué, comme le titre de la page", () => {
        expect(SITE_LABEL).toBe("Députédex");
    });

    it("l'entrée de la liste des députés porte le nom français de la page", () => {
        expect(NAVITEMS.find((i) => i.href === "/deputes")?.label).toBe("Députés");
    });
});

describe("isNavItemActive", () => {
    it("l'accueil n'est actif que sur « / » ; les autres entrées sur leurs sous-pages", () => {
        expect(isNavItemActive("/", "/")).toBe(true);
        expect(isNavItemActive("/", "/groupes")).toBe(false);
        expect(isNavItemActive("/groupes", "/groupes/EPR")).toBe(true);
    });
});
