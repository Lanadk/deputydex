import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { GroupCell } from "./group-cell";

describe("GroupCell", () => {
    it("affiche le sigle, garde le nom complet en info-bulle et dans le nom accessible", () => {
        render(<GroupCell code="RN" label="Rassemblement National" />);

        const link = screen.getByRole("link", { name: "RN (Rassemblement National)" });
        expect(link).toHaveTextContent(/^RN$/);
        expect(link).toHaveAttribute("title", "Rassemblement National");
        expect(link).toHaveAttribute("href", "/groupes/RN");
    });

    it("se contente du sigle quand il n'y a pas d'autre libellé", () => {
        render(<GroupCell code="LIOT" label="LIOT" />);

        const link = screen.getByRole("link", { name: "LIOT" });
        expect(link).not.toHaveAttribute("title");
        expect(link).not.toHaveAttribute("aria-label");
    });
});
