import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ArenaBadgeLabeledLib } from "@/app/(ui)/component-library/molecules/arena-badge-labeled/arena-badge-labeled-lib";

describe("ArenaBadgeLabeledLib", () => {
    it("badge and its name below, read once (the badge's accessible name)", () => {
        render(<ArenaBadgeLabeledLib variant="eclair" label="Frondeur" />);

        expect(screen.getByRole("img", { name: "Frondeur" })).toBeInTheDocument();
        expect(screen.getByText("Frondeur")).toHaveAttribute("aria-hidden", "true");
    });

    it("variant name by default, locked state on the whole molecule", () => {
        const { container } = render(<ArenaBadgeLabeledLib variant="lune" locked />);

        expect(screen.getByText("Badge Lune")).toBeInTheDocument();
        expect(container.firstChild).toHaveClass("arena-badge-labeled-lib", "arena-badge-labeled-lib--locked");
    });
});
