import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { StepperLib } from "@/app/(ui)/component-library/molecules/stepper/stepper-lib";

it("avance, et bloque aux extrémités", () => {
    const onChange = jest.fn();
    render(<StepperLib index={0} total={3} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Étape précédente" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Étape suivante" }));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("Étape 1 sur 3")).toBeInTheDocument();
});
