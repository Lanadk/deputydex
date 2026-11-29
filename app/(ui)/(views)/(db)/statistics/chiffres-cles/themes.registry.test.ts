import {
    KEY_FIGURE_CATEGORIES,
    KEY_FIGURE_THEMES,
    KeyFigureTheme,
    ordreTuilesThemes,
    SOMMAIRE_MIN_SECTIONS,
    sommaireTheme,
    themesDeCategorie,
    themesDisponibles,
} from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

const theme = (slug: string, category: KeyFigureTheme["category"], pret: boolean): KeyFigureTheme => ({
    slug, title: slug, teaser: "", icon: (() => null) as unknown as KeyFigureTheme["icon"],
    color: "bleu", category, sections: pret ? [{} as KeyFigureTheme["sections"][number]] : [],
});

const avecSections = (slug: string, title: string, labels: string[]): KeyFigureTheme => ({
    ...theme(slug, "humain", true),
    title,
    sections: labels.map((label, i) => ({ id: `${slug}-${i}`, label }) as KeyFigureTheme["sections"][number]),
});

describe("sommaire des tuiles", () => {
    it("les sous-thèmes : sans la section qui porte le titre du thème (casse et apostrophes ignorées)", () => {
        const t = avecSections("csp", "Les catégories socio-professionnelles", [
            "Les Catégories socio-professionnelles", "Les catégories populaires", "Face à la population",
        ]);

        expect(sommaireTheme(t).map((s) => s.label)).toEqual(["Les catégories populaires", "Face à la population"]);
        expect(sommaireTheme(avecSections("f", "Les femmes à l'Assemblée", ["Les femmes à l’Assemblée"]))).toEqual([]);
    });

    it(`rien sous ${SOMMAIRE_MIN_SECTIONS} sous-thèmes`, () => {
        expect(sommaireTheme(avecSections("a", "Âge", ["Les âges extrêmes"]))).toEqual([]);
    });

    it("le thème au plus gros sommaire passe en tête, les autres gardent l'ordre du registre", () => {
        const themes = [
            avecSections("a", "A", ["A"]),
            avecSections("b", "B", ["b1", "b2"]),
            avecSections("c", "C", ["c1", "c2", "c3"]),
            avecSections("d", "D", ["d1", "d2", "d3"]),
        ];

        expect(ordreTuilesThemes(themes).map((t) => t.slug)).toEqual(["c", "a", "b", "d"]);
        expect(ordreTuilesThemes(themes.slice(0, 1)).map((t) => t.slug)).toEqual(["a"]);
    });
});

describe("registre des Chiffres clés", () => {
    it("chaque thème a un des trois types de la palette P1 (blanc, rouge, bleu)", () => {
        for (const t of KEY_FIGURE_THEMES) expect(["blanc", "rouge", "bleu"]).toContain(t.color);
    });

    it("deux tuiles voisines d'une même catégorie (ordre affiché) n'ont pas la même couleur", () => {
        for (const { id } of KEY_FIGURE_CATEGORIES) {
            const couleurs = ordreTuilesThemes(themesDeCategorie(id).disponibles).map((t) => t.color);
            couleurs.slice(1).forEach((c, i) => expect(c).not.toBe(couleurs[i]));
        }
    });

    it("thèmes disponibles : ceux qui ont au moins une section, dans l'ordre", () => {
        const themes = [theme("a", "humain", true), theme("b", "humain", false), theme("c", "votes", true)];

        expect(themesDisponibles(themes).map((t) => t.slug)).toEqual(["a", "c"]);
    });

    it("thèmes d'une catégorie : séparés entre disponibles et à venir", () => {
        const themes = [theme("a", "humain", true), theme("b", "humain", false), theme("c", "votes", true)];

        const { disponibles, aVenir } = themesDeCategorie("humain", themes);
        expect(disponibles.map((t) => t.slug)).toEqual(["a"]);
        expect(aVenir.map((t) => t.slug)).toEqual(["b"]);
    });
});
