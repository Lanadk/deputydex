import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// @mui/x-charts est en ESM : le dessin est remplacé par le nombre de points de chaque série ;
// comme le vrai, il refuse une série vide (« Unexpected numItems value: 0 »).
jest.mock("@mui/x-charts/ScatterChart", () => ({
    ScatterChart: ({ series, children }: { series: { id: string; data: unknown[] }[]; children?: React.ReactNode }) => {
        if (series.some((s) => s.data.length === 0)) throw new Error("Unexpected numItems value: 0.");
        return <ul>{series.map((s) => <li key={s.id} data-testid="serie">{`${s.id}:${s.data.length}`}</li>)}{children}</ul>;
    },
}));
jest.mock("@mui/x-charts/ChartsReferenceLine", () => ({ ChartsReferenceLine: ({ label }: { label: string }) => <li data-testid="repere">{label}</li> }));

import { ScatterChartLib } from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";

const point = (id: string) => ({ id, x: 1, y: 1 });
const PAR_REGLE = [
    { id: "retenue", label: "Retenue", color: "red", data: [point("a"), point("b")] },
    { id: "aucune", label: "Aucune", color: "green", data: [point("c")] },
];
const PAR_CATEGORIE = [
    { id: "cat-alpha", label: "Alpha", color: "blue", data: [point("a"), point("c")] },
    { id: "cat-beta", label: "Beta", color: "gold", data: [point("b")] },
];

const series = () => screen.getAllByTestId("serie").map((li) => li.textContent);

describe("ScatterChartLib", () => {
    beforeEach(() => { mockMatchMedia(1280); });

    it("seuils : libellé court sur téléphone seulement", () => {
        const lignes = [{ x: 50, label: "½ : retenue doublée", shortLabel: "½" }, { x: 66, label: "Seuil sans abrégé" }];
        const { unmount } = render(<ScatterChartLib series={PAR_REGLE} referenceLines={lignes} />);
        expect(screen.getAllByTestId("repere").map((e) => e.textContent)).toEqual(["½ : retenue doublée", "Seuil sans abrégé"]);
        unmount();

        mockMatchMedia(390);
        render(<ScatterChartLib series={PAR_REGLE} referenceLines={lignes} />);
        expect(screen.getAllByTestId("repere").map((e) => e.textContent)).toEqual(["½", "Seuil sans abrégé"]);
    });

    it("clic sur un item de la légende : seule cette série garde ses points ; « Tout afficher » rétablit", () => {
        render(<ScatterChartLib series={PAR_REGLE} />);

        fireEvent.click(screen.getByRole("button", { name: "Aucune" }));
        expect(series()).toEqual(["aucune:1"]);

        fireEvent.click(screen.getByRole("button", { name: "Retenue" }));
        expect(series()).toEqual(["retenue:2", "aucune:1"]);

        fireEvent.click(screen.getByRole("button", { name: "Tout afficher" }));
        expect(series()).toEqual(["retenue:2", "aucune:1"]);
        expect(screen.queryByRole("button", { name: "Tout afficher" })).toBeNull();
    });

    it("série sans point : pas dessinée, mais gardée dans la légende", () => {
        render(<ScatterChartLib series={[...PAR_REGLE, { id: "vide", label: "Vide", data: [] }]} />);
        expect(series()).toEqual(["retenue:2", "aucune:1"]);
        expect(screen.getByRole("button", { name: "Vide" })).toBeInTheDocument();
    });

    it("jeux de couleurs : choix « Catégorie », puis une ou plusieurs catégories", () => {
        render(
            <ScatterChartLib
                series={PAR_REGLE}
                colorings={[{ id: "regle", label: "Retenue", series: PAR_REGLE }, { id: "categorie", label: "Catégorie", series: PAR_CATEGORIE }]}
            />,
        );

        fireEvent.click(screen.getByRole("tab", { name: "Catégorie" }));
        expect(series()).toEqual(["cat-alpha:2", "cat-beta:1"]);

        fireEvent.click(screen.getByRole("button", { name: "Beta" }));
        expect(series()).toEqual(["cat-beta:1"]);
        fireEvent.click(screen.getByRole("button", { name: "Alpha" }));
        expect(series()).toEqual(["cat-alpha:2", "cat-beta:1"]);
        expect(screen.getByRole("button", { name: "Alpha" })).toHaveAttribute("aria-pressed", "true");
    });
});
