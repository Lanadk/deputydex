import { fireEvent, render, screen } from "@testing-library/react";
import { SearchableSelect } from "@/app/(ui)/components/liste/searchable-select";

const options = [
    { value: "D1", label: "Projet de loi de finances (900)" },
    { value: "D2", label: "Énergie et climat (30)" },
    { value: "D3", label: "Finances locales (12)" },
];

function setup(value = "") {
    const onChange = jest.fn();
    render(<SearchableSelect label="Dossier" allLabel="Tous les dossiers" options={options} value={value} onChange={onChange} />);
    return { onChange, input: screen.getByRole("combobox", { name: "Dossier" }) };
}
const labels = () => screen.queryAllByRole("option").map((option) => option.textContent);

describe("SearchableSelect", () => {
    beforeAll(() => {
        // Absent de jsdom.
        Element.prototype.scrollIntoView = jest.fn();
    });

    it("montre tout à l'ouverture, puis filtre sans tenir compte des accents ni de l'ordre des mots", () => {
        const { input } = setup();
        fireEvent.click(input);
        expect(labels()).toEqual(["Tous les dossiers", ...options.map(({ label }) => label)]);
        fireEvent.change(input, { target: { value: "climat energie" } });
        expect(labels()).toEqual(["Énergie et climat (30)"]);
        fireEvent.change(input, { target: { value: "zzz" } });
        expect(screen.getByText("Aucun résultat")).toBeInTheDocument();
    });

    it("se choisit à la souris ou au clavier", () => {
        const { input, onChange } = setup();
        fireEvent.change(input, { target: { value: "finances" } });
        fireEvent.keyDown(input, { key: "ArrowDown" });
        fireEvent.keyDown(input, { key: "Enter" });
        expect(onChange).toHaveBeenLastCalledWith("D3");
        expect(input).toHaveAttribute("aria-expanded", "false");

        fireEvent.click(input);
        fireEvent.click(screen.getByRole("option", { name: "Projet de loi de finances (900)" }));
        expect(onChange).toHaveBeenLastCalledWith("D1");
    });

    it("garde le choix en cours si l'on sort sans choisir, et permet de l'enlever", () => {
        const { input, onChange } = setup("D2");
        expect(input).toHaveValue("Énergie et climat (30)");
        fireEvent.change(input, { target: { value: "fin" } });
        fireEvent.keyDown(input, { key: "Escape" });
        expect(input).toHaveValue("Énergie et climat (30)");
        expect(onChange).not.toHaveBeenCalled();

        fireEvent.click(input);
        fireEvent.click(screen.getByRole("option", { name: "Tous les dossiers" }));
        expect(onChange).toHaveBeenCalledWith("");
    });
});
