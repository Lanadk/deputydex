import { fireEvent, render, screen } from "@testing-library/react";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";

const noop = () => {};

describe("TablePaginationLib", () => {
    it("n'affiche Première et Dernière que si leurs actions sont fournies", () => {
        render(<TablePaginationLib page={2} pageCount={5} onPrevAction={noop} onNextAction={noop} />);
        expect(screen.queryByRole("button", { name: "Première" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Dernière" })).toBeNull();
    });

    it("appelle Première et Dernière", () => {
        const premiere = jest.fn();
        const derniere = jest.fn();
        render(<TablePaginationLib page={2} pageCount={5} onPrevAction={noop} onNextAction={noop} onFirstAction={premiere} onLastAction={derniere} />);
        fireEvent.click(screen.getByRole("button", { name: "Première" }));
        fireEvent.click(screen.getByRole("button", { name: "Dernière" }));
        expect(premiere).toHaveBeenCalledTimes(1);
        expect(derniere).toHaveBeenCalledTimes(1);
    });

    it("désactive Première sur la première page et Dernière sur la dernière", () => {
        const { rerender } = render(<TablePaginationLib page={1} pageCount={5} onPrevAction={noop} onNextAction={noop} onFirstAction={noop} onLastAction={noop} />);
        expect(screen.getByRole("button", { name: "Première" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Dernière" })).toBeEnabled();
        rerender(<TablePaginationLib page={5} pageCount={5} onPrevAction={noop} onNextAction={noop} onFirstAction={noop} onLastAction={noop} />);
        expect(screen.getByRole("button", { name: "Première" })).toBeEnabled();
        expect(screen.getByRole("button", { name: "Dernière" })).toBeDisabled();
    });
});
