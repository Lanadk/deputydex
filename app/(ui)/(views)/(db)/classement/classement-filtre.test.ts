import { filtrerClassement, pageDeLigne, parseVueClassement } from "./classement-filtre";

const lignes = [
    { id: "a", nom: "Éric Ciotti" },
    { id: "b", nom: "Thibault Bazin" },
    { id: "c", nom: "Mathilde Panot" },
];

describe("filtrerClassement", () => {
    it("garde tout l'ordre sans recherche", () => {
        expect(filtrerClassement(lignes, "  ", (l) => l.nom)).toEqual(lignes);
    });

    it("ignore accents et casse", () => {
        expect(filtrerClassement(lignes, "eric", (l) => l.nom).map((l) => l.id)).toEqual(["a"]);
        expect(filtrerClassement(lignes, "BAZ", (l) => l.nom).map((l) => l.id)).toEqual(["b"]);
    });
});

describe("pageDeLigne", () => {
    it("donne la page de la ligne, à partir de 1", () => {
        expect(pageDeLigne(lignes, "a", (l) => l.id, 2)).toBe(1);
        expect(pageDeLigne(lignes, "c", (l) => l.id, 2)).toBe(2);
    });

    it("null si la ligne est absente", () => {
        expect(pageDeLigne(lignes, "z", (l) => l.id, 2)).toBeNull();
    });
});

describe("parseVueClassement", () => {
    it("députés par défaut", () => {
        expect(parseVueClassement(null)).toBe("deputes");
        expect(parseVueClassement("autre")).toBe("deputes");
        expect(parseVueClassement("groupes")).toBe("groupes");
    });
});
