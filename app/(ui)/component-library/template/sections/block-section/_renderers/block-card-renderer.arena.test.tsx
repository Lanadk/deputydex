import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BlockCardRenderer } from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-card-renderer";

describe("BlockCardRenderer — carte d'arène", () => {
    it("transmet le ton de la carte (toit bleu clair « centre » de la fiche groupe)", () => {
        render(
            <BlockCardRenderer
                config={{ id: "card-arene-groupe", displayType: "arena-badge-case" }}
                data={{ data: { title: "Centre du groupe", tone: "centre", badges: [] } }}
                loading={false}
            />
        );

        expect(screen.getByRole("region", { name: "Centre du groupe" })).toHaveClass("arena-badge-case-lib--centre");
    });
});
