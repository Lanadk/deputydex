import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BlockCardRenderer } from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import type { CardRenderers } from "@/app/(ui)/section-engine/blocks/card/card-renderer.types";
import { SITE_CARDS } from "@/app/(ui)/section-engine/site-cards";

describe("BlockCardRenderer — cartes déclarées", () => {
    it("affiche la carte avec le rendu déclaré pour son type, et lui passe sa donnée", () => {
        const kpi = jest.fn(() => <p>Rendu déclaré</p>);
        const data = { data: { value: 42, label: "Réponse" } };

        render(<BlockCardRenderer config={{ id: "c", displayType: "kpi-card" }} data={data} loading={false} renderers={{ ...SITE_CARDS, "kpi-card": kpi }} />);

        expect(screen.getByText("Rendu déclaré")).toBeInTheDocument();
        expect(kpi).toHaveBeenCalledWith(data);
    });

    it("refuse à la compilation un type de carte sans rendu", () => {
        const { "kpi-card": kpi, ...incomplete } = SITE_CARDS;
        // @ts-expect-error le rendu de `kpi-card` manque
        const renderers: CardRenderers = incomplete;
        expect(renderers["kpi-card"]).toBeUndefined();
        expect(kpi).toBeDefined();
    });
});
