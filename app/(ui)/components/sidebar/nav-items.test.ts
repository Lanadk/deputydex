import { isNavItemActive, NAVITEMS, SITE_LABEL } from "@/app/(ui)/components/sidebar/nav-items";

describe("NAVITEMS", () => {
    it("menu principal par blocs : les personnes, la vie d'une loi, les analyses, le contexte", () => {
        const labelsOf = (section: string) => NAVITEMS.filter((i) => i.section === section).map((i) => i.label);

        expect(labelsOf("entry")).toEqual(["Accueil"]);
        expect(labelsOf("people")).toEqual(["Députés", "Groupes", "Hémicycle"]);
        expect(labelsOf("work")).toEqual(["Dossiers", "Amendements", "Débats publics", "Scrutins"]);
        expect(labelsOf("analysis")).toEqual(["Classement", "Statistiques"]);
        expect(labelsOf("context")).toEqual(["Législatures"]);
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
