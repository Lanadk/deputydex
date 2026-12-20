import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import MethodologieClient from "@/app/(ui)/(views)/methodologie/methodologie-client";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";

describe("MethodologieClient", () => {
    beforeEach(() => globalThis.history.replaceState(null, "", "/"));

    it("affiche un onglet par thème et le premier thème par défaut", () => {
        render(<MethodologieClient />);
        expect(screen.getAllByRole("tab")).toHaveLength(METHODOLOGIE_THEMES.length);
        expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(METHODOLOGIE_THEMES[0].title);
    });

    it("n'affiche que les fiches du thème sélectionné", async () => {
        render(<MethodologieClient />);
        const [premier, second] = METHODOLOGIE_THEMES;
        const ficheDuSecond = second!.fiches[0]!.title;
        expect(screen.queryByText(ficheDuSecond)).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("tab", { name: new RegExp(second!.title) }));

        expect(await screen.findByText(ficheDuSecond)).toBeInTheDocument();
        expect(screen.queryByText(premier.fiches[0]!.title)).not.toBeInTheDocument();
        expect(globalThis.location.hash).toBe(`#${second!.id}`);
    });

    it("ouvre le thème désigné par l'ancre de l'adresse", () => {
        const cible = METHODOLOGIE_THEMES[3]!;
        globalThis.history.replaceState(null, "", `/#${cible.id}`);

        render(<MethodologieClient />);

        expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(cible.title);
    });
});
