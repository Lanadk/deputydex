/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeFiltres } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-filtres";

describe("ThemeFiltres", () => {
    it("remonte la valeur choisie sous le nom du paramètre", () => {
        const onChange = jest.fn();
        const filtres = [{ param: "typeDebat" as const, label: "Type de débat", options: [{ value: "", label: "Tous" }, { value: "qag", label: "QAG" }] }];
        render(<ThemeFiltres filtres={filtres} choix={{}} onChange={onChange} />);
        fireEvent.change(screen.getByRole("combobox"), { target: { value: "qag" } });

        expect(onChange).toHaveBeenCalledWith({ typeDebat: "qag" });
    });
});
