import { fireEvent, render, screen } from "@testing-library/react";
import { ChartLegendLib, toggleLegendSelection } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";

const ITEMS = [
    { id: "Alpha", label: "Alpha", color: "red" },
    { id: "Beta", label: "Beta", color: "gold" },
];

describe("ChartLegendLib", () => {
    it("légende simple sans onToggle : pas de bouton", () => {
        render(<ChartLegendLib items={ITEMS} />);
        expect(screen.queryAllByRole("button")).toHaveLength(0);
    });

    it("légende cliquable : bascule d'un item, items non choisis atténués, « Tout afficher »", () => {
        const onToggle = jest.fn();
        const onReset = jest.fn();
        render(<ChartLegendLib items={ITEMS} selected={["Alpha"]} onToggle={onToggle} onReset={onReset} />);

        const alpha = screen.getByRole("button", { name: "Alpha" });
        const beta = screen.getByRole("button", { name: "Beta" });
        expect(alpha.getAttribute("aria-pressed")).toBe("true");
        expect(beta.className).toContain("chart-legend-lib__item--off");

        fireEvent.click(beta);
        expect(onToggle).toHaveBeenCalledWith("Beta");
        fireEvent.click(screen.getByRole("button", { name: "Tout afficher" }));
        expect(onReset).toHaveBeenCalled();
    });

    it("sans sélection : rien d'atténué, pas de « Tout afficher »", () => {
        render(<ChartLegendLib items={ITEMS} selected={[]} onToggle={jest.fn()} onReset={jest.fn()} />);
        expect(screen.queryByRole("button", { name: "Tout afficher" })).toBeNull();
        expect(screen.getByRole("button", { name: "Beta" }).className).not.toContain("--off");
    });

    it("toggleLegendSelection ajoute puis retire", () => {
        expect(toggleLegendSelection(["Alpha"], "Beta")).toEqual(["Alpha", "Beta"]);
        expect(toggleLegendSelection(["Alpha", "Beta"], "Alpha")).toEqual(["Beta"]);
    });
});
