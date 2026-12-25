import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ArenaBadgeTooltipLib } from "@/app/(ui)/components/arena/arena-badge-tooltip-lib";

describe("ArenaBadgeTooltipLib", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    const hover = (el: Element) => {
        fireEvent.mouseEnter(el);
        act(() => { jest.advanceTimersByTime(200); });
    };

    it("opens a bubble with the name, the rule and the date on hover", () => {
        render(<ArenaBadgeTooltipLib variant="eclair" label="Frondeur" description="Contre son groupe 50 fois." earnedOn="12 mars 2025" />);

        hover(screen.getByRole("img", { name: "Frondeur" }).closest(".arena-badge-tooltip-lib")!);

        const tooltip = screen.getByRole("tooltip");
        expect(tooltip).toHaveTextContent("Frondeur");
        expect(tooltip).toHaveTextContent("Contre son groupe 50 fois.");
        expect(tooltip).toHaveTextContent("Obtenu le 12 mars 2025");
    });

    it("says a locked badge is not earned yet, whatever the date", () => {
        render(<ArenaBadgeTooltipLib variant="lune" label="Noctambule" earnedOn="1 janvier 2025" locked />);

        hover(screen.getByRole("img", { name: "Noctambule (non obtenu)" }).closest(".arena-badge-tooltip-lib")!);

        expect(screen.getByRole("tooltip")).toHaveTextContent("Pas encore obtenu");
        expect(screen.getByRole("tooltip")).not.toHaveTextContent("1 janvier 2025");
    });

    it("shows the progress of a badge still to earn, never of an earned one", () => {
        const progress = { label: "42 / 100", ratio: 0.42 };
        const { rerender } = render(<ArenaBadgeTooltipLib variant="eclair" label="Frondeur" progress={progress} locked />);

        hover(screen.getByRole("img", { name: "Frondeur (non obtenu)" }).closest(".arena-badge-tooltip-lib")!);
        expect(screen.getByRole("tooltip")).toHaveTextContent("42 / 100");

        rerender(<ArenaBadgeTooltipLib variant="eclair" label="Frondeur" progress={progress} />);
        expect(screen.getByRole("tooltip")).not.toHaveTextContent("42 / 100");
    });

    it("draws the progress bar under a badge still to earn, without hovering", () => {
        const progress = { label: "42 / 100", ratio: 0.42 };
        const bar = () => document.querySelector(".arena-badge-progress-bar-lib__fill");
        const { rerender } = render(<ArenaBadgeTooltipLib variant="eclair" progress={progress} locked />);
        expect(bar()).toHaveStyle({ width: "42%" });

        rerender(<ArenaBadgeTooltipLib variant="eclair" progress={progress} />);
        expect(bar()).toBeNull();
    });

    it("shows how many times a badge was earned, on the badge itself, only above one", () => {
        const { rerender } = render(<ArenaBadgeTooltipLib variant="eclair" times={3} />);
        expect(screen.getByRole("button")).toHaveTextContent("×3");

        rerender(<ArenaBadgeTooltipLib variant="eclair" times={1} />);
        expect(screen.getByRole("button")).not.toHaveTextContent("×");
    });

    it("lists every obtention in the bubble, in place of the first date", () => {
        render(<ArenaBadgeTooltipLib variant="eclair" label="Soudé" times={2} earnedOn="30 novembre 2022" history={["16e législature", "17e législature"]} />);

        hover(screen.getByRole("img", { name: "Soudé" }).closest(".arena-badge-tooltip-lib")!);

        const tooltip = screen.getByRole("tooltip");
        expect(tooltip).toHaveTextContent("Obtenu 2 fois");
        expect(tooltip).toHaveTextContent("16e législature");
        expect(tooltip).toHaveTextContent("17e législature");
        expect(tooltip).not.toHaveTextContent("30 novembre 2022");
    });

    it("dates the first obtention and gives the total of a counter earned several times", () => {
        render(<ArenaBadgeTooltipLib variant="eclair" label="Plume" times={2} earnedOn="3 mai 2024" detail="Au total : 1 250" />);

        hover(screen.getByRole("img", { name: "Plume" }).closest(".arena-badge-tooltip-lib")!);

        const tooltip = screen.getByRole("tooltip");
        expect(tooltip).toHaveTextContent("Obtenu 2 fois, la première le 3 mai 2024");
        expect(tooltip).toHaveTextContent("Au total : 1 250");
    });

    it("is reachable with the keyboard: a native button named after the badge, the bubble opens on focus", () => {
        render(<ArenaBadgeTooltipLib variant="etoile" description="Règle du badge." />);

        const trigger = screen.getByRole("button", { name: "Badge Étoile" });
        expect(trigger).toHaveAttribute("type", "button");
        expect(trigger).not.toHaveAttribute("tabindex");

        act(() => { trigger.focus(); });
        expect(screen.getByRole("tooltip")).toHaveTextContent("Règle du badge.");
    });
});
