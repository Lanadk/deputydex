import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { DifficultyGaugeLib } from "@/app/(ui)/component-library/molecules/difficulty-gauge/difficulty-gauge-lib";
import { LanaUIProvider } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { LANA_LABELS_EN } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

const barres = (container: HTMLElement) =>
    [...container.querySelectorAll<HTMLElement>(".difficulty-gauge__bar")];

describe("DifficultyGaugeLib", () => {
    it.each([
        [1, "Facile", "var(--lana-accent)"],
        [3, "Modéré", "var(--lana-accent-warm)"],
        [5, "Expert", "var(--lana-accent-danger)"],
    ] as const)("niveau %s : « %s », barres remplies dans la couleur du niveau", (level, label, color) => {
        const { container } = render(<DifficultyGaugeLib level={level} />);
        expect(screen.getByRole("img", { name: `Difficulté : ${label} (${level}/5)` })).toBeInTheDocument();
        expect(screen.getByText(label)).toBeInTheDocument();
        const remplies = barres(container).filter((b) => b.style.opacity === "1");
        expect(remplies).toHaveLength(level);
        expect(remplies[0]!.style.backgroundColor).toBe(color);
        expect(barres(container)[4]!.style.height).toBe("22px");
    });

    it("libellé fourni, masqué, petite taille et className", () => {
        const { container } = render(<DifficultyGaugeLib level={2} label="Simple" showLabel={false} size="small" className="ici" />);
        expect(screen.getByRole("img", { name: "Difficulté : Simple (2/5)" })).toHaveClass("difficulty-gauge", "ici");
        expect(screen.queryByText("Simple")).toBeNull();
        expect(barres(container)[0]!.style.width).toBe("3px");
        expect(barres(container)[4]!.style.height).toBe(`${22 * 0.7}px`);
    });

    it("libellés du provider", () => {
        render(
            <LanaUIProvider labels={LANA_LABELS_EN}>
                <DifficultyGaugeLib level={4} />
            </LanaUIProvider>,
        );
        expect(screen.getByRole("img", { name: "Difficulty: Advanced (4/5)" })).toBeInTheDocument();
    });
});
