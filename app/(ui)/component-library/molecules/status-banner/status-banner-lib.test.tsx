import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { StatusBannerLib } from "./status-banner-lib";

describe("StatusBannerLib", () => {
    it("annonce le réglage appliqué, sans action par défaut", () => {
        render(<StatusBannerLib label="Barème par défaut" text="Modifiable." />);
        expect(screen.getByRole("status")).toHaveTextContent("Barème par défaut");
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("propose l'action donnée", () => {
        const onClick = jest.fn();
        render(<StatusBannerLib label="Votre choix" text="Modifiable." highlighted action={{ text: "Revenir", onClick }} />);
        fireEvent.click(screen.getByRole("button", { name: "Revenir" }));
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
