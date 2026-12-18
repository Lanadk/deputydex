import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";
import { useState } from "react";
import { DeputyFilter, type SortDir } from "@/app/(ui)/components/deputes/deputy-filter";
import type { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";

const deputies = [{ deputeGroupeCode: "RN" }, { deputeGroupeCode: "LFI-NFP" }] as DeputesCardDTO[];

function renderFilter(selectedGroupe: string | null, onSelectGroupeAction = jest.fn()) {
    render(
        <DeputyFilter
            count={12}
            deputies={deputies}
            selectedGroupe={selectedGroupe}
            sortDir="asc"
            searchQuery=""
            onSelectGroupeAction={onSelectGroupeAction}
            onSortDirAction={jest.fn()}
            onSearchQueryAction={jest.fn()}
        />
    );
    return onSelectGroupeAction;
}

describe("DeputyFilter sur téléphone", () => {
    beforeEach(() => {
        mockMatchMedia(390);
    });

    it("ne compte aucun filtre sans groupe choisi", () => {
        renderFilter(null);
        expect(screen.getByRole("button", { name: "Filtrer" })).toBeInTheDocument();
    });

    it("compte le groupe choisi et le retire avec « Réinitialiser »", async () => {
        const onSelectGroupeAction = renderFilter("RN");

        await userEvent.click(screen.getByRole("button", { name: "Filtrer (1)" }));
        expect(screen.getByRole("button", { name: "Voir 12 députés" })).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));

        expect(onSelectGroupeAction).toHaveBeenCalledWith(null);
    });

    it("affiche le tri choisi dès le premier clic, panneau ouvert", async () => {
        function Stateful() {
            const [sortDir, setSortDir] = useState<SortDir>("asc");
            return (
                <DeputyFilter
                    count={12}
                    deputies={deputies}
                    selectedGroupe={null}
                    sortDir={sortDir}
                    searchQuery=""
                    onSelectGroupeAction={jest.fn()}
                    onSortDirAction={setSortDir}
                    onSearchQueryAction={jest.fn()}
                />
            );
        }
        render(<Stateful/>);

        await userEvent.click(screen.getByRole("button", { name: "Filtrer" }));
        await userEvent.click(screen.getByRole("button", { name: "Z → A" }));

        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Z → A" })).toHaveClass("btn-lib--primary");
        expect(screen.getByRole("button", { name: "A → Z" })).toHaveClass("btn-lib--secondary");
    });
});

describe("DeputyFilter — badges de groupe", () => {
    beforeEach(() => {
        mockMatchMedia(1280);
    });

    it("affiche chaque groupe en badge sur le fond de sa couleur, le choisi enfoncé", () => {
        renderFilter("RN");

        const rn = screen.getByRole("button", { name: "Rassemblement National" });
        expect(rn).toHaveAttribute("aria-pressed", "true");
        expect(rn.querySelector(".badge-lib")).toHaveStyle({ backgroundColor: "#003189", color: "#ffffff" });
        expect(screen.getByRole("button", { name: "La France insoumise" })).toHaveAttribute("aria-pressed", "false");
        expect(screen.getByRole("button", { name: "Tous" })).toHaveAttribute("aria-pressed", "false");
    });

    it("garde le sigle pour le téléphone et le nom complet à partir de sm", () => {
        renderFilter(null);

        const lfi = screen.getByRole("button", { name: "La France insoumise" });
        expect(lfi.querySelector(".sm\\:hidden")).toHaveTextContent("LFI-NFP");
        expect(lfi.querySelector(".sm\\:inline-flex")).toHaveTextContent("La France insoumise");
    });

    it("choisit un groupe, et le désélectionne au second clic", async () => {
        const onSelectGroupeAction = renderFilter("RN");

        await userEvent.click(screen.getByRole("button", { name: "La France insoumise" }));
        expect(onSelectGroupeAction).toHaveBeenLastCalledWith("LFI-NFP");
        await userEvent.click(screen.getByRole("button", { name: "Rassemblement National" }));
        expect(onSelectGroupeAction).toHaveBeenLastCalledWith(null);
    });
});
