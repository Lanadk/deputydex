import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BlockCardRenderer } from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import { SITE_CARDS } from "@/app/(ui)/section-engine/site-cards";

describe("BlockCardRenderer — carte d'arène", () => {
    it("transmet le ton de la carte (toit bleu clair « centre » de la fiche groupe)", () => {
        render(
            <BlockCardRenderer
                config={{ id: "card-arene-groupe", displayType: "arena-badge-case" }}
                data={{ data: { title: "Centre du groupe", tone: "centre", badges: [] } }}
                loading={false}
                renderers={SITE_CARDS}
            />
        );

        expect(screen.getByRole("region", { name: "Centre du groupe" })).toHaveClass("arena-frame-lib--centre");
    });
});
