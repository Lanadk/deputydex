import React from "react";
import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { FicheStickyHeader } from "@/app/(ui)/components/fiche/fiche-sticky-header";

type Rappel = (entries: Partial<IntersectionObserverEntry>[]) => void;

describe("FicheStickyHeader", () => {
    let rappel: Rappel = () => {};

    beforeEach(() => {
        (global as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
            constructor(cb: Rappel) { rappel = cb; }
            observe() {}
            disconnect() {}
        };
    });

    it("adds the photo and the name once stuck, removes them when back at the top", () => {
        const { container } = render(
            <FicheStickyHeader nom="Claire Lejeune" image={<span>photo</span>}>
                <p>Onglets</p>
            </FicheStickyHeader>
        );
        const entete = container.querySelector(".fiche-sticky-header");

        expect(screen.getByText("Onglets")).toBeInTheDocument();
        expect(entete).not.toHaveClass("fiche-sticky-header--stuck");

        act(() => rappel([{ isIntersecting: false, boundingClientRect: { top: -10 } as DOMRect }]));
        expect(entete).toHaveClass("fiche-sticky-header--stuck");
        expect(screen.getByText("Claire Lejeune")).toBeInTheDocument();

        act(() => rappel([{ isIntersecting: true, boundingClientRect: { top: 10 } as DOMRect }]));
        expect(entete).not.toHaveClass("fiche-sticky-header--stuck");
    });

    it("below the viewport (not yet reached): not stuck", () => {
        const { container } = render(
            <FicheStickyHeader nom="RN" image={null}><p>Onglets</p></FicheStickyHeader>
        );

        act(() => rappel([{ isIntersecting: false, boundingClientRect: { top: 900 } as DOMRect }]));
        expect(container.querySelector(".fiche-sticky-header")).not.toHaveClass("fiche-sticky-header--stuck");
    });
});
