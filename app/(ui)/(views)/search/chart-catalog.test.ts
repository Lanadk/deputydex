/** @jest-environment node */
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { buildChartCatalog, renderChartCatalog } from "@/app/(ui)/(views)/search/build-chart-catalog";

const FILE = path.join(process.cwd(), "app", "domains", "search", "references", "chart-catalog.ts");

describe("the chart catalog of the search", () => {
    it("is up to date with the site (`npm run catalogue`)", () => {
        const expected = renderChartCatalog(buildChartCatalog());
        if (process.env.UPDATE_CHART_CATALOG) writeFileSync(FILE, expected);

        // Git peut avoir extrait le fichier avec des fins de ligne Windows.
        expect(readFileSync(FILE, "utf8").replaceAll("\r\n", "\n")).toBe(expected);
    });
});
