import React, { useRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MatchNavigatorLib } from "@/app/(ui)/component-library/molecules/match-navigator/match-navigator-lib";

function Page({ query }: { query: string }) {
    const zone = useRef<HTMLDivElement>(null);
    return (
        <>
            <div ref={zone}><mark>un</mark> <mark>deux</mark></div>
            <MatchNavigatorLib targetRef={zone} query={query} />
        </>
    );
}

describe("MatchNavigatorLib", () => {
    it("n'apparaît pas sans mot cherché", () => {
        render(<Page query="" />);

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("saute d'une occurrence à l'autre, en boucle", async () => {
        render(<Page query="x" />);
        expect(await screen.findByText("2 occurrences")).toBeInTheDocument();
        const suivante = screen.getByRole("button", { name: "Occurrence suivante" });

        fireEvent.click(suivante);
        expect(screen.getByText("1 sur 2")).toBeInTheDocument();
        expect(screen.getByText("un")).toHaveClass("is-current-match");

        fireEvent.click(screen.getByRole("button", { name: "Occurrence précédente" }));
        expect(screen.getByText("2 sur 2")).toBeInTheDocument();
        expect(screen.getByText("deux")).toHaveClass("is-current-match");
        expect(screen.getByText("un")).not.toHaveClass("is-current-match");
    });
});
