/** Relit le menu avec la visibilité voulue. */
function menuHrefs(visible: boolean): string[] {
    jest.resetModules();
    jest.doMock("@/app/(ui)/components/search/visibility", () => ({ SEARCH_VISIBLE: visible }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- module relu après le changement de visibilité
    const { NAVITEMS } = require("@/app/(ui)/components/sidebar/nav-items");
    return NAVITEMS.map((item: { href: string }) => item.href);
}

describe("SEARCH_VISIBLE", () => {
    it("masquée : pas d'entrée de menu", () => {
        expect(menuHrefs(false)).not.toContain("/search");
    });

    it("visible : l'entrée de menu revient", () => {
        expect(menuHrefs(true)).toContain("/search");
    });
});
