import { buildThemeBreadcrumbJsonLd, buildThemeJsonLd } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-seo";
import type { KeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

const theme = {
    slug: "femmes-assemblee",
    title: "Les femmes à l'Assemblée nationale",
    teaser: "Répartition actuelle et évolution de la part de femmes élues, législature après législature.",
    sections: [{ id: "s1" }],
} as unknown as KeyFigureTheme;

describe("theme-seo", () => {
    it("décrit un thème rempli comme un Dataset", () => {
        const data = buildThemeJsonLd(theme)!;
        expect(data["@type"]).toBe("Dataset");
        expect(data.name).toBe("Les femmes à l'Assemblée nationale — Chiffres clés");
        expect(data.description).toBe(theme.teaser);
        expect(data.url).toBe("https://deputedex.fr/statistics/chiffres-cles/femmes-assemblee");
    });

    it("ne décrit aucun jeu de données pour un thème encore vide", () => {
        expect(buildThemeJsonLd({ ...theme, sections: [] })).toBeNull();
    });

    it("fil d'Ariane jusqu'au thème", () => {
        const items = buildThemeBreadcrumbJsonLd(theme).itemListElement as { name: string; position: number }[];
        expect(items.map((i) => i.name)).toEqual(["Accueil", "Statistiques", "Chiffres clés", theme.title]);
        expect(items.map((i) => i.position)).toEqual([1, 2, 3, 4]);
    });
});
