import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BackLinkLib } from "./back-link-lib";
import { LanaUIProvider } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { LANA_LABELS_EN } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

describe("BackLinkLib", () => {
    it("mène à la destination qu'il nomme et ajoute la classe donnée", () => {
        render(<BackLinkLib href="/liste" label="Liste" className="extra" />);
        const lien = screen.getByRole("link", { name: "Retour : Liste" });
        expect(lien).toHaveAttribute("href", "/liste");
        expect(lien).toHaveClass("back-link-lib", "extra");
    });

    it("transmet le clic", () => {
        const onClick = jest.fn((e: React.MouseEvent) => e.preventDefault());
        render(<BackLinkLib href="/liste" label="Liste" onClick={onClick} />);
        fireEvent.click(screen.getByRole("link"));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("suit la langue fournie", () => {
        render(<LanaUIProvider base={LANA_LABELS_EN}><BackLinkLib href="/list" label="List" /></LanaUIProvider>);
        expect(screen.getByRole("link", { name: "Back to List" })).toBeInTheDocument();
    });
});