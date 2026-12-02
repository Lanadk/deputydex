import { fireEvent, render, screen } from "@testing-library/react";
import { ChartLegendLib, toggleLegendSelection } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";

const ITEMS = [
    { id: "RN", label: "RN", color: "red" },
    { id: "EPR", label: "EPR", color: "gold" },
];

describe("ChartLegendLib", () => {
    it("légende simple sans onToggle : pas de bouton", () => {
        render(<ChartLegendLib items={ITEMS} />);
        expect(screen.queryAllByRole("button")).toHaveLength(0);
    });

    it("légende cliquable : bascule d'un item, items non choisis atténués, « Tout afficher »", () => {
        const onToggle = jest.fn();
        const onReset = jest.fn();
        render(<ChartLegendLib items={ITEMS} selected={["RN"]} onToggle={onToggle} onReset={onReset} />);

        const rn = screen.getByRole("button", { name: "RN" });
        const epr = screen.getByRole("button", { name: "EPR" });
        expect(rn.getAttribute("aria-pressed")).toBe("true");
        expect(epr.className).toContain("chart-legend-lib__item--off");

        fireEvent.click(epr);
        expect(onToggle).toHaveBeenCalledWith("EPR");
        fireEvent.click(screen.getByRole("button", { name: "Tout afficher" }));
        expect(onReset).toHaveBeenCalled();
    });

    it("sans sélection : rien d'atténué, pas de « Tout afficher »", () => {
        render(<ChartLegendLib items={ITEMS} selected={[]} onToggle={jest.fn()} onReset={jest.fn()} />);
        expect(screen.queryByRole("button", { name: "Tout afficher" })).toBeNull();
        expect(screen.getByRole("button", { name: "EPR" }).className).not.toContain("--off");
    });

    it("toggleLegendSelection ajoute puis retire", () => {
        expect(toggleLegendSelection(["RN"], "EPR")).toEqual(["RN", "EPR"]);
        expect(toggleLegendSelection(["RN", "EPR"], "RN")).toEqual(["EPR"]);
    });
});
