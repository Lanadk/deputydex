import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { StepListLib } from "@/app/(ui)/component-library/molecules/step-list/step-list-lib";

it("marque l'étape courante et rend la ligne choisie", () => {
    const onSelect = jest.fn();
    render(<StepListLib steps={[{ title: "A", text: "a" }, { title: "B", text: "b" }]} active={0} onSelect={onSelect} />);
    const [premiere, seconde] = screen.getAllByRole("button");
    expect(premiere).toHaveAttribute("aria-current", "step");
    fireEvent.click(seconde!);
    expect(onSelect).toHaveBeenCalledWith(1, seconde!.parentElement);
});
