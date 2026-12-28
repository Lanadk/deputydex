import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BlockCardRenderer } from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import { SITE_CARDS } from "@/app/(ui)/section-engine/site-cards";

describe("BlockCardRenderer — chargement", () => {
    const config = { id: "kpi-membres", displayType: "kpi-card" } as const;

    it("réserve la place de la carte pendant le chargement", () => {
        const { container } = render(<BlockCardRenderer renderers={SITE_CARDS} config={config} data={null} loading={true} />);

        expect(container.firstChild).toHaveAttribute("aria-busy", "true");
        expect(screen.getByText("Chargement…")).toBeInTheDocument();
    });

    it("ne rend rien une fois chargée sans données", () => {
        const { container } = render(<BlockCardRenderer renderers={SITE_CARDS} config={config} data={null} loading={false} />);

        expect(container).toBeEmptyDOMElement();
    });
});
