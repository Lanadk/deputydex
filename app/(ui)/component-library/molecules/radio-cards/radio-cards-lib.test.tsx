import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { RadioCardsLib } from "./radio-cards-lib";

const OPTIONS = [
    { id: "a", label: "Option A", description: "Texte A", badge: "par défaut" },
    { id: "b", label: "Option B" },
];

describe("RadioCardsLib", () => {
    it("rend un groupe de radios étiqueté, l'option choisie cochée", () => {
        render(<RadioCardsLib legend="Scénarios" options={OPTIONS} value="a" onSelect={jest.fn()} />);
        expect(screen.getByRole("group", { name: "Scénarios" })).toBeInTheDocument();
        expect(screen.getByRole("radio", { name: /Option A/ })).toBeChecked();
        expect(screen.getByRole("radio", { name: /Option B/ })).not.toBeChecked();
        expect(screen.getByText("par défaut")).toBeInTheDocument();
    });

    it("signale le choix d'une autre option, et le clic sur l'option déjà cochée", () => {
        const onSelect = jest.fn();
        render(<RadioCardsLib legend="Scénarios" options={OPTIONS} value="a" onSelect={onSelect} />);
        fireEvent.click(screen.getByRole("radio", { name: /Option B/ }));
        expect(onSelect).toHaveBeenLastCalledWith("b");
        fireEvent.click(screen.getByRole("radio", { name: /Option A/ }));
        expect(onSelect).toHaveBeenLastCalledWith("a");
    });

    it("aucune option cochée quand la valeur est null", () => {
        render(<RadioCardsLib legend="Scénarios" options={OPTIONS} value={null} onSelect={jest.fn()} />);
        expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();
    });
});
