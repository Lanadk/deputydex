import { withLabelColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";

const PALETTE = ["p0", "p1"];

describe("withLabelColors", () => {
    it("couleur de l'item, puis colorByLabel, puis la palette (cyclique, par position)", () => {
        const colorByLabel = (label: string) => (label === "B" ? "fromLabel" : undefined);
        const items = [{ label: "A", color: "explicit" }, { label: "B", color: "explicit" }, { label: "B" }, { label: "C" }];

        expect(withLabelColors(items, colorByLabel, PALETTE).map((i) => i.color)).toEqual(["explicit", "explicit", "fromLabel", "p1"]);
    });

    it("sans colorByLabel : la palette dans l'ordre", () => {
        const items = [{ label: "A" }, { label: "B" }, { label: "C" }];
        expect(withLabelColors(items, undefined, PALETTE).map((i) => i.color)).toEqual(["p0", "p1", "p0"]);
    });
});
