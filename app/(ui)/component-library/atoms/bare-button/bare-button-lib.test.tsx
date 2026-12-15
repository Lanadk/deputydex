import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { BareButtonLib } from "./bare-button-lib";

describe("BareButtonLib", () => {
    it("rend un bouton qui ne soumet pas de formulaire, avec son contenu", () => {
        render(<BareButtonLib aria-label="Badge">contenu</BareButtonLib>);
        const bouton = screen.getByRole("button", { name: "Badge" });
        expect(bouton).toHaveAttribute("type", "button");
        expect(bouton).toHaveTextContent("contenu");
    });

    it("transmet les écouteurs et ajoute la classe donnée", () => {
        const onFocus = jest.fn();
        render(<BareButtonLib className="extra" onFocus={onFocus}>x</BareButtonLib>);
        const bouton = screen.getByRole("button");
        fireEvent.focus(bouton);
        expect(onFocus).toHaveBeenCalledTimes(1);
        expect(bouton).toHaveClass("bare-button-lib", "extra");
    });
});
