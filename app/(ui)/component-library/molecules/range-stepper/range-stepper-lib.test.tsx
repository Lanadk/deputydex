import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { RangeStepperLib } from "./range-stepper-lib";

function renderLib(value: number, props: Partial<React.ComponentProps<typeof RangeStepperLib>> = {}) {
    const onChange = jest.fn();
    render(<RangeStepperLib label="Votes" value={value} onChange={onChange} max={50} valueLabel={`${value} %`} {...props} />);
    return onChange;
}

describe("RangeStepperLib", () => {
    it("étiquette le curseur et annonce sa valeur", () => {
        renderLib(20, { valueText: "20 % du score" });
        const curseur = screen.getByRole("slider", { name: "Votes" });
        expect(curseur).toHaveValue("20");
        expect(curseur).toHaveAttribute("aria-valuetext", "20 % du score");
    });

    it("− et + ramènent une valeur décimale sur le pas entier voisin", () => {
        const onChange = renderLib(21.2);
        fireEvent.click(screen.getByRole("button", { name: "Votes : diminuer" }));
        expect(onChange).toHaveBeenLastCalledWith(21);
        fireEvent.click(screen.getByRole("button", { name: "Votes : augmenter" }));
        expect(onChange).toHaveBeenLastCalledWith(22);
    });

    it("respecte le pas et les bornes", () => {
        const onChange = renderLib(45, { step: 5, min: 5 });
        fireEvent.click(screen.getByRole("button", { name: "Votes : augmenter" }));
        expect(onChange).toHaveBeenLastCalledWith(50);
        fireEvent.change(screen.getByRole("slider"), { target: { value: "0" } });
        expect(onChange).toHaveBeenLastCalledWith(5);
    });

    it("désactive − au minimum et + au maximum", () => {
        renderLib(0, { decrementLabel: "un de moins" });
        expect(screen.getByRole("button", { name: "un de moins" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Votes : augmenter" })).toBeEnabled();
    });
});
