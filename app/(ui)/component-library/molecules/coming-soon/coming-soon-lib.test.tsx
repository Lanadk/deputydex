import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";

describe("ComingSoonLib", () => {
    it("mention « Disponible bientôt » par défaut ; l'aperçu est flouté, hors lecture et hors clavier", () => {
        render(<ComingSoonLib><button>Action cachée</button></ComingSoonLib>);

        expect(screen.getByRole("status")).toHaveTextContent("Disponible bientôt");
        const apercu = screen.getByText("Action cachée").closest(".coming-soon__apercu")!;
        expect(apercu).toHaveAttribute("aria-hidden", "true");
        expect(apercu).toHaveAttribute("inert");
        expect(screen.queryByRole("button", { name: "Action cachée" })).not.toBeInTheDocument();
    });

    it("mention personnalisée", () => {
        render(<ComingSoonLib label="Calcul en préparation"><p>aperçu</p></ComingSoonLib>);
        expect(screen.getByRole("status")).toHaveTextContent("Calcul en préparation");
    });

    it("intensité du flou réglable (`blur`), valeur du CSS par défaut sinon", () => {
        const { container, rerender } = render(<ComingSoonLib blur={2}><p>aperçu</p></ComingSoonLib>);
        expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--coming-soon-blur")).toBe("2px");

        rerender(<ComingSoonLib><p>aperçu</p></ComingSoonLib>);
        expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--coming-soon-blur")).toBe("");
    });
});
