import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// Graphique remplacé (@mui/x-charts est en ESM) : c'est le chargement à la demande qui est testé ici.
jest.mock("@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib", () => ({
    BarChartLib: ({ title }: { title?: string }) => <p>Graphique {title}</p>,
}));

import { LazyBarChartLib } from "@/app/(ui)/component-library/molecules/chart/lazy-charts";

describe("lazy-charts", () => {
    it("affiche le cadre en chargement, puis le graphique une fois son code chargé", async () => {
        render(<LazyBarChartLib title="Effectifs" data={[]} />);

        expect(screen.getByRole("heading", { name: "Effectifs" })).toBeInTheDocument();
        expect(screen.getByText("Chargement ...")).toBeInTheDocument();

        expect(await screen.findByText("Graphique Effectifs")).toBeInTheDocument();
    });

    it("preload charge le code du graphique sans l'afficher", async () => {
        await expect(LazyBarChartLib.preload()).resolves.toBeDefined();
    });
});
