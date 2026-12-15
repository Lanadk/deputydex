import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { TargetTotalLib } from "./target-total-lib";

function renderLib(total: number, dirty = true) {
    const onApply = jest.fn();
    const onCancel = jest.fn();
    render(<TargetTotalLib total={total} hint="Doit faire 100 %." dirty={dirty} applyLabel="Appliquer" onApply={onApply} onCancel={onCancel} />);
    return { onApply, onCancel };
}

describe("TargetTotalLib", () => {
    it("dit l'écart et bloque la validation tant que le total n'est pas atteint", () => {
        renderLib(103);
        expect(screen.getByText(/Total : 103 %/).parentElement).toHaveTextContent("3 points de trop");
        expect(screen.getByText("Doit faire 100 %.")).toBeInTheDocument();
        const appliquer = screen.getByRole("button", { name: "Appliquer" });
        expect(appliquer).toBeDisabled();
        expect(appliquer).toHaveAccessibleDescription(/3 points de trop/);
    });

    it("dit ce qui manque, au singulier pour un point", () => {
        renderLib(99);
        expect(screen.getByText(/Total : 99 %/).parentElement).toHaveTextContent("il manque 1 point");
    });

    it("valide et annule quand le total est juste", () => {
        const { onApply, onCancel } = renderLib(100);
        expect(screen.queryByText("Doit faire 100 %.")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Appliquer" }));
        fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
        expect(onApply).toHaveBeenCalledTimes(1);
        expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it("n'affiche pas les actions sans modification", () => {
        renderLib(100, false);
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
