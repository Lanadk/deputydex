import { fireEvent, render, screen } from "@testing-library/react";
import { PeriodeChamps } from "@/app/(ui)/components/liste/periode-champs";

describe("PeriodeChamps", () => {
    it("transmet un jour complet, pas une année en cours de frappe", () => {
        const onChange = jest.fn();
        render(<PeriodeChamps label="Voté" du="" au="2026-12-31" onChange={onChange} />);
        const field = screen.getByLabelText("Voté à partir du");
        expect(field).toHaveAttribute("max", "2026-12-31");

        fireEvent.change(field, { target: { value: "0202-03-04" } });
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.change(field, { target: { value: "2026-03-04" } });
        expect(onChange).toHaveBeenCalledWith({ du: "2026-03-04" });
    });

    it("se vide quand les filtres sont effacés", () => {
        const { rerender } = render(<PeriodeChamps label="Voté" du="" au="2026-12-31" onChange={jest.fn()} />);
        rerender(<PeriodeChamps label="Voté" du="" au="" onChange={jest.fn()} />);
        expect(screen.getByLabelText("Jusqu'au")).toHaveValue("");
    });
});
