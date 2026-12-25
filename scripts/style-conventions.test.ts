/**
 * @jest-environment node
 */
import {
    MAX_CSS_LINES,
    checkCssImported,
    checkCssImportsInCode,
    checkCssSize,
    checkGlobals,
    checkLayers,
    checkLiteralColors,
    checkPaletteUse,
    checkThemeSelectors,
    checkThemeTokens,
    literalColors,
    themeTokens,
    topLevelStatements,
} from "./style-conventions";

const file = (name: string, content: string) => ({ file: name, content });
const component = (content: string) => file("app/(ui)/components/x/x.css", content);
const theme = (path: string, content: string) => file(`app/(ui)/theme/${path}`, content);

describe("topLevelStatements", () => {
    it("ne garde que le premier niveau, sans les commentaires", () => {
        const css = `/* .faux { } */ @import "./a.css"; @layer components { .a { color: inherit; } } .b { }`;
        expect(topLevelStatements(css)).toEqual([`@import "./a.css"`, "@layer components", ".b"]);
    });
});

describe("THEME-02 : tokens des trois thèmes", () => {
    const light = theme("themes/light/a.css", ":root { --x: 1; }");
    const dark = theme("themes/dark/a.css", ":root.dark { --x: 2; }");
    const accessible = theme("themes/accessible/a.css", ":root.accessible { --x: 3; }");

    it("accepte un token présent partout", () => {
        expect(checkThemeTokens([light, dark, accessible])).toEqual([]);
    });

    it("signale le thème où il manque", () => {
        expect(checkThemeTokens([light, accessible])).toMatchObject([{ rule: "THEME-02", message: "--x manque dans :root.dark." }]);
    });

    it("accepte un token commun redéfini par un seul thème", () => {
        const shared = theme("tokens/aliases.css", ":root { --ui: 1; }");
        const override = theme("themes/dark/b.css", ":root.dark { --ui: 2; }");
        expect(checkThemeTokens([shared, override])).toEqual([]);
    });

    it("accepte les renvois --lana-* posés sur :root", () => {
        expect(checkThemeTokens([theme("lana-bridge.css", ":root { --lana-x: var(--x); }")])).toEqual([]);
    });

    it("ignore un token écrit dans un commentaire", () => {
        expect(themeTokens(":root {\n /* --ancien: 1; */\n}")[":root"].size).toBe(0);
    });
});

describe("THEME-03 : sélecteur d'un fichier de thème", () => {
    it("refuse un autre thème dans le dossier d'un thème", () => {
        expect(checkThemeSelectors([theme("themes/dark/a.css", ":root { --x: 1; }")])).toMatchObject([{ rule: "THEME-03" }]);
    });

    it("accepte le sélecteur du dossier", () => {
        expect(checkThemeSelectors([theme("themes/dark/a.css", ":root.dark { --x: 1; }")])).toEqual([]);
    });
});

describe("CSS-01 : tout fichier est importé", () => {
    const manifest = file("app/globals.css", `@import "./(ui)/styles/index.css";`);
    const index = file("app/(ui)/styles/index.css", `@import "../components/x/x.css";`);

    it("accepte une chaîne d'imports complète", () => {
        expect(checkCssImported([manifest, index, component("")])).toEqual([]);
    });

    it("signale un fichier oublié, même importé en commentaire", () => {
        const commented = file("app/(ui)/styles/index.css", `/* @import "../components/x/x.css"; */`);
        expect(checkCssImported([manifest, commented, component("")])).toMatchObject([{ rule: "CSS-01", file: component("").file }]);
    });
});

describe("CSS-02 : globals.css", () => {
    it("accepte les imports, les plugins et la base", () => {
        const css = `@import "tailwindcss"; @plugin "p"; @layer base { body { margin: 0; } }`;
        expect(checkGlobals([file("app/globals.css", css)])).toEqual([]);
    });

    it("refuse un style de composant", () => {
        const css = "@layer components { .a {} } .b {}";
        expect(checkGlobals([file("app/globals.css", css)])).toHaveLength(2);
    });
});

describe("CSS-03 : règles dans une couche", () => {
    it("accepte @layer et @keyframes", () => {
        expect(checkLayers([component("@layer components { .a {} } @keyframes k { to {} }")])).toEqual([]);
    });

    it.each([".a {}", "@media (max-width: 1px) { .a {} }"])("refuse `%s`", (css) => {
        expect(checkLayers([component(css)])).toMatchObject([{ rule: "CSS-03" }]);
    });
});

describe("CSS-04 : couleurs en dur", () => {
    it.each(["#fff", "white", "rgb(10 20 30 / .5)", "hsl(0 0% 0%)"])("relève %s", (color) => {
        expect(literalColors(`.a { color: ${color}; }`)).toEqual([color]);
    });

    it.each(["var(--ui-white)", "rgb(0 0 0 / .35)", "rgba(255, 255, 255, 0.1)", "color-mix(in srgb, currentColor 20%, transparent)"])(
        "permet %s",
        (value) => {
            expect(literalColors(`.a { color: ${value}; }`)).toEqual([]);
        },
    );

    it("ne confond pas propriétés et sélecteurs avec des couleurs", () => {
        expect(literalColors(".a--red:hover { white-space: nowrap; }")).toEqual([]);
    });

    it("laisse theme/ écrire des couleurs", () => {
        expect(checkLiteralColors([theme("tokens/palette.css", ":root { --p: #fff; }")])).toEqual([]);
        expect(checkLiteralColors([component(".a { color: #fff; }")])).toMatchObject([{ rule: "CSS-04" }]);
    });
});

describe("CSS-05 : palette", () => {
    const css = ".a { color: var(--p1-red-3); }";

    it("refuse un nouveau composant qui la lit", () => {
        expect(checkPaletteUse([component(css)])).toMatchObject([{ rule: "CSS-05" }]);
    });

    it("tolère les exceptions listées", () => {
        expect(checkPaletteUse([file("app/(ui)/components/home/home-arene.css", css)])).toEqual([]);
    });
});

describe("CSS-06 : taille", () => {
    it("refuse au-delà de la limite", () => {
        expect(checkCssSize([component("a\n".repeat(MAX_CSS_LINES))])).toEqual([]);
        expect(checkCssSize([component("a\n".repeat(MAX_CSS_LINES + 1))])).toMatchObject([{ rule: "CSS-06" }]);
    });
});

describe("CSS-07 : import de CSS dans le code", () => {
    it.each([`import "./x.css";`, `import styles from "./x.module.css";`])("refuse `%s` dans un composant", (content) => {
        expect(checkCssImportsInCode([file("app/(ui)/components/x/x.tsx", content)])).toMatchObject([{ rule: "CSS-07" }]);
    });

    it("permet le layout racine", () => {
        expect(checkCssImportsInCode([file("app/layout.tsx", `import "./globals.css";`)])).toEqual([]);
    });
});
