import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

const mockUsePathname = jest.fn();
jest.mock("next/navigation", () => ({
    usePathname: () => mockUsePathname(),
    useRouter: () => ({ back: jest.fn(), push: jest.fn() }),
}));

const mockSetLegislature = jest.fn();
jest.mock("@/app/(ui)/providers/legislature-provider", () => ({
    useLegislature: () => ({
        legislature: { id: 2, number: 17, startDate: null, endDate: null },
        legislatures: [
            { id: 2, number: 17, startDate: null, endDate: null },
            { id: 1, number: 16, startDate: null, endDate: "2024-06-09" },
        ],
        setLegislature: mockSetLegislature,
        loading: false,
        unavailableLegislatureNumbers: new Set(),
    }),
}));

import { LegislatureBar } from "@/app/(ui)/components/legislatures/legislature-bar";
import { isLegislatureSelectorHidden } from "@/app/(ui)/components/legislatures/legislature-selector";

describe("LegislatureBar", () => {
    afterEach(() => jest.resetAllMocks());

    it("porte le sélecteur au-dessus du contenu d'une page de données", () => {
        mockUsePathname.mockReturnValue("/deputes/PA1");

        const { container } = render(<LegislatureBar><p>contenu</p></LegislatureBar>);

        const barre = container.querySelector(".barre-legislature__barre");
        expect(barre).toContainElement(screen.getByText("17ème"));
        expect(screen.getByText("contenu")).toBeInTheDocument();
    });

    it("n'ajoute aucune barre là où le sélecteur est masqué : le contenu seul", () => {
        mockUsePathname.mockReturnValue("/statistics");

        const { container } = render(<LegislatureBar><p>contenu</p></LegislatureBar>);

        expect(container.querySelector(".barre-legislature")).toBeNull();
        expect(screen.getByText("contenu")).toBeInTheDocument();
    });

    it("sur une page intérieure sans sélecteur, la barre porte le retour", () => {
        mockUsePathname.mockReturnValue("/scrutins/VTANR5L17V1");

        const { container } = render(<LegislatureBar><p>contenu</p></LegislatureBar>);

        expect(container.querySelector(".barre-legislature__barre")).toContainElement(screen.getByRole("link", { name: "Retour : Scrutins" }));
    });

    it("le panneau s'ouvre sans retirer le bouton de la barre", () => {
        mockUsePathname.mockReturnValue("/groupes");

        render(<LegislatureBar><p>contenu</p></LegislatureBar>);
        fireEvent.click(screen.getByText("17ème"));

        expect(screen.getByText("16 ème législature")).toBeInTheDocument();
        expect(screen.getByText("17ème")).toBeInTheDocument();
    });

    it("choisir une législature la sélectionne et referme le panneau", () => {
        mockUsePathname.mockReturnValue("/groupes");

        render(<LegislatureBar><p>contenu</p></LegislatureBar>);
        fireEvent.click(screen.getByText("17ème"));
        fireEvent.click(screen.getByText("16 ème législature"));

        expect(mockSetLegislature).toHaveBeenCalledWith(expect.objectContaining({ number: 16 }));
        expect(screen.queryByText("16 ème législature")).toBeNull();
    });
});

describe("isLegislatureSelectorHidden", () => {
    it.each(["/assistant", "/", "/legislatures", "/statistics", "/statistics/avance", "/statistics/avance/x", "/scrutins/VTANR5L17V1", "/debats/seance/17/CRSANR5L17S2027O1N084-1", "/debats/question/QANR5L17QG1682"])(
        "masqué sur %s",
        (pathname) => expect(isLegislatureSelectorHidden(pathname)).toBe(true),
    );

    it.each(["/deputes", "/deputes/PA1", "/groupes/RN", "/scrutins", "/statistics/chiffres-cles", "/classement", "/debats", "/debats/seances", "/debats/questions-ecrites"])(
        "affiché sur %s",
        (pathname) => expect(isLegislatureSelectorHidden(pathname)).toBe(false),
    );
});
