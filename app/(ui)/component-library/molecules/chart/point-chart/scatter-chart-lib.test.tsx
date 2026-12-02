import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// @mui/x-charts est en ESM : le dessin est remplacé par le nombre de points de chaque série ;
// comme le vrai, il refuse une série vide (« Unexpected numItems value: 0 »).
jest.mock("@mui/x-charts/ScatterChart", () => ({
    ScatterChart: ({ series }: { series: { id: string; data: unknown[] }[] }) => {
        if (series.some((s) => s.data.length === 0)) throw new Error("Unexpected numItems value: 0.");
        return <ul>{series.map((s) => <li key={s.id} data-testid="serie">{`${s.id}:${s.data.length}`}</li>)}</ul>;
    },
}));
jest.mock("@mui/x-charts/ChartsReferenceLine", () => ({ ChartsReferenceLine: () => null }));

import { ScatterChartLib } from "@/app/(ui)/component-library/molecules/chart/point-chart/scatter-chart-lib";

const point = (id: string) => ({ id, x: 1, y: 1 });
const PAR_REGLE = [
    { id: "retenue", label: "Retenue", color: "red", data: [point("a"), point("b")] },
    { id: "aucune", label: "Aucune", color: "green", data: [point("c")] },
];
const PAR_GROUPE = [
    { id: "groupe-RN", label: "RN", color: "blue", data: [point("a"), point("c")] },
    { id: "groupe-EPR", label: "EPR", color: "gold", data: [point("b")] },
];

const series = () => screen.getAllByTestId("serie").map((li) => li.textContent);

describe("ScatterChartLib", () => {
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

    it("jeux de couleurs : choix « Groupe politique », puis un ou plusieurs groupes", () => {
        render(
            <ScatterChartLib
                series={PAR_REGLE}
                colorings={[{ id: "regle", label: "Retenue", series: PAR_REGLE }, { id: "groupe", label: "Groupe politique", series: PAR_GROUPE }]}
            />,
        );

        fireEvent.click(screen.getByRole("tab", { name: "Groupe politique" }));
        expect(series()).toEqual(["groupe-RN:2", "groupe-EPR:1"]);

        fireEvent.click(screen.getByRole("button", { name: "EPR" }));
        expect(series()).toEqual(["groupe-EPR:1"]);
        fireEvent.click(screen.getByRole("button", { name: "RN" }));
        expect(series()).toEqual(["groupe-RN:2", "groupe-EPR:1"]);
        expect(screen.getByRole("button", { name: "RN" })).toHaveAttribute("aria-pressed", "true");
    });
});
