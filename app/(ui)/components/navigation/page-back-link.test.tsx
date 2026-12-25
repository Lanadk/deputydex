import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

let mockPathname = "/deputes";
const mockBack = jest.fn();
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
    usePathname: () => mockPathname,
    useRouter: () => ({ back: mockBack, push: mockPush }),
}));

import { NavigationHistoryProvider } from "@/app/(ui)/components/navigation/navigation-history-provider";
import { PageBackLink } from "@/app/(ui)/components/navigation/page-back-link";

const renderTree = () => <NavigationHistoryProvider><PageBackLink /></NavigationHistoryProvider>;

describe("PageBackLink", () => {
    beforeEach(() => {
        mockBack.mockClear();
        mockPush.mockClear();
        window.sessionStorage.clear();
    });

    it("après une navigation dans le site, revient en arrière", () => {
        window.history.pushState(null, "", "/deputes");
        mockPathname = "/deputes";
        const { rerender } = render(renderTree());
        expect(screen.queryByRole("link")).toBeNull();

        mockPathname = "/deputes/PA1";
        rerender(renderTree());
        fireEvent.click(screen.getByRole("link", { name: "Retour : Députés" }));

        expect(mockBack).toHaveBeenCalled();
    });

    it("en arrivant directement, mène à la page au-dessus sans toucher à l'historique", () => {
        mockPathname = "/scrutins/VT1";
        render(renderTree());

        const link = screen.getByRole("link", { name: "Retour : Scrutins" });
        expect(link).toHaveAttribute("href", "/scrutins");
        fireEvent.click(link);
        expect(mockBack).not.toHaveBeenCalled();
        expect(mockPush).toHaveBeenCalledWith("/scrutins");
    });
});