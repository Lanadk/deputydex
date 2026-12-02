import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BlockCardRenderer } from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-card-renderer";

describe("BlockCardRenderer — chargement", () => {
    const config = { id: "kpi-membres", displayType: "kpi-card" } as const;

    it("réserve la place de la carte pendant le chargement", () => {
        const { container } = render(<BlockCardRenderer config={config} data={null} loading={true} />);

        expect(container.firstChild).toHaveAttribute("aria-busy", "true");
        expect(screen.getByText("Chargement…")).toBeInTheDocument();
    });

    it("ne rend rien une fois chargée sans données", () => {
        const { container } = render(<BlockCardRenderer config={config} data={null} loading={false} />);

        expect(container).toBeEmptyDOMElement();
    });
});
