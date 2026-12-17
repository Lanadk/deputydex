import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";

jest.mock("next/navigation", () => ({ usePathname: () => "/groupes" }));

const mockToggle = jest.fn();
const mockSetOpen = jest.fn();
let mockIsOpen = true;
jest.mock("@/app/(ui)/providers/sidebar-provider", () => ({
    useSidebar: () => ({ isOpen: mockIsOpen, toggle: mockToggle, setOpen: mockSetOpen }),
}));

import AppSidebar from "@/app/(ui)/components/sidebar/app-sidebar";

const setViewportWidth = (width: number) => mockMatchMedia(width);

describe("AppSidebar — ouvert ou fermé selon la largeur", () => {
    beforeEach(() => mockSetOpen.mockClear());

    it("s'ouvre sur grand écran, reste fermé sur mobile", () => {
        setViewportWidth(1440);
        const { unmount } = render(<AppSidebar />);
        expect(mockSetOpen).toHaveBeenLastCalledWith(true);
        unmount();

        setViewportWidth(820);
        render(<AppSidebar />);
        expect(mockSetOpen).toHaveBeenLastCalledWith(false);
    });

    it("se referme quand la fenêtre passe sous 1024 px, sans se rouvrir au retour", () => {
        const fenetre = setViewportWidth(1440);
        render(<AppSidebar />);
        mockSetOpen.mockClear();

        act(() => fenetre.resize(820));
        expect(mockSetOpen).toHaveBeenCalledWith(false);

        mockSetOpen.mockClear();
        act(() => fenetre.resize(1440));
        expect(mockSetOpen).not.toHaveBeenCalled();
    });
});

describe("AppSidebar — fond du menu mobile", () => {
    beforeEach(() => {
        mockToggle.mockClear();
        mockIsOpen = true;
    });

    it("en mobile, menu ouvert : un bouton « Fermer le menu » ferme le menu", () => {
        setViewportWidth(800);
        render(<AppSidebar />);

        fireEvent.click(screen.getByRole("button", { name: "Fermer le menu" }));

        expect(mockToggle).toHaveBeenCalledTimes(1);
    });

    it("pas de fond quand le menu est fermé", () => {
        setViewportWidth(800);
        mockIsOpen = false;
        render(<AppSidebar />);

        expect(screen.queryByRole("button", { name: "Fermer le menu" })).not.toBeInTheDocument();
    });

    it("pas de fond sur grand écran", () => {
        setViewportWidth(1440);
        render(<AppSidebar />);

        expect(screen.queryByRole("button", { name: "Fermer le menu" })).not.toBeInTheDocument();
    });
});

describe("AppSidebar — bulles du menu replié", () => {
    beforeEach(() => setViewportWidth(1440));

    it("replié : chaque lien est nommé par son libellé, la bulle s'ouvre au survol", async () => {
        mockIsOpen = false;
        render(<AppSidebar />);

        const lien = screen.getByRole("link", { name: "Groupes" });
        fireEvent.mouseEnter(lien);
        expect(await screen.findByRole("tooltip")).toHaveTextContent("Groupes");
        fireEvent.mouseLeave(lien);
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

        // L'entrée du menu et le « © » du bas, qui n'affiche que le symbole une fois replié.
        expect(screen.getAllByRole("link", { name: "Mentions légales" })).toHaveLength(2);
    });

    it("déplié : libellés visibles, pas de bulle", () => {
        mockIsOpen = true;
        render(<AppSidebar />);

        fireEvent.mouseEnter(screen.getByRole("link", { name: "Groupes" }));

        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
});
