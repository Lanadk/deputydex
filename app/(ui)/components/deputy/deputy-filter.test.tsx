import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { mockMatchMedia } from "@/app/(ui)/_shared/hook/match-media.mock";
import { useState } from "react";
import { DeputyFilter, type SortDir } from "@/app/(ui)/components/deputy/deputy-filter";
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
