import React from "react";
import { render, screen } from "@testing-library/react";
import { ThresholdBarsLib } from "@/app/(ui)/component-library/molecules/threshold-bars/threshold-bars-lib";

it("affiche les valeurs et nomme le seuil", () => {
    render(<ThresholdBarsLib bars={[{ name: "A", value: 8, tone: "strong" }]} threshold={{ value: 5, name: "la moitié" }} />);
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("Trait en pointillés : la moitié.")).toBeInTheDocument();
});
