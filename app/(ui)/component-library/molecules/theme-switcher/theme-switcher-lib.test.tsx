import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

const mockSetTheme = jest.fn();
jest.mock("next-themes", () => ({ useTheme: () => ({ theme: "light", setTheme: mockSetTheme }) }));

import { ThemeSwitcherLib } from "@/app/(ui)/component-library/molecules/theme-switcher/theme-switcher-lib";

describe("ThemeSwitcherLib", () => {
    beforeEach(() => mockSetTheme.mockClear());

    it("groupe les trois thèmes sous le nom « Thème », le thème courant coché", () => {
        render(<ThemeSwitcherLib />);

        expect(screen.getByRole("radiogroup", { name: "Thème" })).toBeInTheDocument();
        expect(screen.getAllByRole("radio")).toHaveLength(3);
        expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();
    });

    it("applique le thème choisi", () => {
        render(<ThemeSwitcherLib />);

        fireEvent.click(screen.getByRole("radio", { name: "Dark" }));

        expect(mockSetTheme).toHaveBeenCalledWith("dark");
    });

    it("vertical : annoncé comme tel", () => {
        render(<ThemeSwitcherLib orientation="vertical" />);

        expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-orientation", "vertical");
    });
});
