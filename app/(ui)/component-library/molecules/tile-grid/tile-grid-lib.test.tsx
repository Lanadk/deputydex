import React from "react";
import { render, screen } from "@testing-library/react";
import { TileGridLib } from "@/app/(ui)/component-library/molecules/tile-grid/tile-grid-lib";

it("compte chaque état dans la clé", () => {
    render(<TileGridLib items={[{ tone: "strong", name: "présents" }, { tone: "strong", name: "présents" }, { tone: "struck", name: "retirés" }]} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["2 présents", "1 retirés"]);
});
