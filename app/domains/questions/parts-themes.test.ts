import { NB_THEMES_DETAILLES, partsThemes } from "@/app/domains/questions/parts-themes";

const themes = (...volumes: number[]) => volumes.map((questions, i) => ({ theme: `t${i + 1}`, questions, rang: i + 1 }));
const sansEspaces = (texte: string) => texte.replace(/\s/g, " ");

describe("partsThemes", () => {
    it("donne la part de chaque thème", () => {
        expect(partsThemes(themes(3, 1)).map((i) => sansEspaces(i.label))).toEqual(["t1 : 75 %", "t2 : 25 %"]);
    });

    it("réunit les thèmes au-delà des principaux", () => {
        const items = partsThemes(themes(...Array<number>(NB_THEMES_DETAILLES + 3).fill(1)));

        expect(items).toHaveLength(NB_THEMES_DETAILLES + 1);
        expect(items.at(-1)).toMatchObject({ value: 3 });
        expect(sansEspaces(items.at(-1)!.label)).toBe("Autres thèmes (3) : 30 %");
    });

    it("ne rend rien sans question", () => {
        expect(partsThemes([])).toEqual([]);
    });
});
