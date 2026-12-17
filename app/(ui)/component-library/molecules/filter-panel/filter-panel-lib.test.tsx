import React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";

function renderPanel(props: Partial<React.ComponentProps<typeof FilterPanelLib>> = {}) {
    return render(
        <FilterPanelLib activeCount={0} {...props}>
            <label>Portée <select aria-label="Portée"><option>Tous</option></select></label>
        </FilterPanelLib>
    );
}

const trigger = () => screen.getByRole("button", { name: /Filtrer/ });

describe("FilterPanelLib", () => {
    afterEach(() => {
        document.documentElement.style.overflow = "";
    });

    describe("bouton « Filtrer »", () => {
        it("n'affiche pas de compteur sans filtre actif", () => {
            mockMatchMedia(390);
            renderPanel();
            expect(trigger()).toHaveTextContent(/^Filtrer$/);
        });

        it("affiche le nombre de filtres actifs", () => {
            mockMatchMedia(390);
            renderPanel({ activeCount: 2 });
            expect(trigger()).toHaveTextContent("Filtrer (2)");
        });
    });

    describe("ouverture et fermeture", () => {
        it("ouvre un dialogue, met le focus sur le premier champ et bloque le défilement", async () => {
            mockMatchMedia(390);
            renderPanel();
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

            await userEvent.click(trigger());

            expect(screen.getByRole("dialog", { name: "Filtres" })).toBeInTheDocument();
            expect(trigger()).toHaveAttribute("aria-expanded", "true");
            expect(screen.getByRole("button", { name: "Fermer" })).toHaveFocus();
            expect(document.documentElement.style.overflow).toBe("hidden");
        });

        it("se ferme avec Échap et rend le focus au bouton", async () => {
            mockMatchMedia(390);
            renderPanel();
            await userEvent.click(trigger());

            await userEvent.keyboard("{Escape}");

            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
            expect(trigger()).toHaveFocus();
            expect(document.documentElement.style.overflow).toBe("");
        });

        it("se ferme en touchant à côté", async () => {
            mockMatchMedia(390);
            const { container } = renderPanel();
            await userEvent.click(trigger());

            const backdrop = container.querySelector(".filter-panel-lib__backdrop");
            expect(backdrop).not.toBeNull();
            await userEvent.click(backdrop!);

            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
            expect(trigger()).toHaveFocus();
        });

        it("se ferme avec le bouton de résultats", async () => {
            mockMatchMedia(390);
            renderPanel({ resultLabel: "Voir 12 résultat(s)" });
            await userEvent.click(trigger());

            await userEvent.click(screen.getByRole("button", { name: "Voir 12 résultat(s)" }));

            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        it("se ferme quand l'écran passe en largeur tablette", async () => {
            const screenWidth = mockMatchMedia(390);
            renderPanel();
            await userEvent.click(trigger());

            act(() => screenWidth.resize(820));

            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
            expect(document.documentElement.style.overflow).toBe("");
        });
    });

    it("garde le focus dans le panneau avec Tab", async () => {
        mockMatchMedia(390);
        renderPanel();
        await userEvent.click(trigger());
        const close = screen.getByRole("button", { name: "Fermer" });
        const lastButton = screen.getByRole("button", { name: "Voir les résultats" });

        await userEvent.tab({ shift: true });
        expect(lastButton).toHaveFocus();

        await userEvent.tab();
        expect(close).toHaveFocus();
    });

    describe("Réinitialiser", () => {
        it("est absent sans filtre actif", async () => {
            mockMatchMedia(390);
            renderPanel({ onReset: jest.fn() });
            await userEvent.click(trigger());
            expect(screen.queryByRole("button", { name: "Réinitialiser" })).not.toBeInTheDocument();
        });

        it("appelle onReset quand des filtres sont actifs", async () => {
            mockMatchMedia(390);
            const onReset = jest.fn();
            renderPanel({ activeCount: 1, onReset });
            await userEvent.click(trigger());

            await userEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));

            expect(onReset).toHaveBeenCalledTimes(1);
        });
    });
});
