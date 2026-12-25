import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MobileDisclosureLib } from "@/app/(ui)/component-library/molecules/mobile-disclosure/mobile-disclosure-lib";

it("déplie au clic, et reste visible sur grand écran", () => {
    render(<MobileDisclosureLib><p>Détail</p></MobileDisclosureLib>);
    const zone = screen.getByText("Détail").parentElement!;
    expect(zone).toHaveClass("hidden", "lg:block");
    fireEvent.click(screen.getByRole("button", { name: "Le détail +" }));
    expect(zone).not.toHaveClass("hidden");
    expect(screen.getByRole("button", { name: "Masquer le détail −" })).toHaveAttribute("aria-expanded", "true");
});

it("prend les libellés donnés", () => {
    render(<MobileDisclosureLib showLabel="Lire" hideLabel="Fermer"><p>Réponse</p></MobileDisclosureLib>);
    fireEvent.click(screen.getByRole("button", { name: "Lire" }));
    expect(screen.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
});
