/** Relit les modules avec la visibilité voulue. L'icône est appelée sans rendu : React serait chargé deux fois. */
function charger(visible: boolean) {
    jest.resetModules();
    jest.doMock("@/app/(ui)/components/methodologie/visibilite", () => ({ METHODOLOGIE_VISIBLE: visible }));
    /* eslint-disable @typescript-eslint/no-require-imports -- modules relus après le changement de visibilité */
    const { IconeMethodologie } = require("@/app/(ui)/components/methodologie/lien-comprendre");
    const { NAVITEMS } = require("@/app/(ui)/components/sidebar/nav-items");
    /* eslint-enable @typescript-eslint/no-require-imports */
    return {
        icone: IconeMethodologie({ href: "/methodologie" }),
        adresses: NAVITEMS.map((item: { href: string }) => item.href),
    };
}

describe("METHODOLOGIE_VISIBLE", () => {
    it("masquée : ni entrée de menu, ni icône", () => {
        const { icone, adresses } = charger(false);
        expect(icone).toBeNull();
        expect(adresses).not.toContain("/methodologie");
    });

    it("visible : l'entrée de menu et l'icône reviennent", () => {
        const { icone, adresses } = charger(true);
        expect(icone.props.href).toBe("/methodologie");
        expect(adresses).toContain("/methodologie");
    });
});
