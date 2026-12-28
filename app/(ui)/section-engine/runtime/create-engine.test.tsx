import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { createSectionEngine } from "@/app/(ui)/section-engine/runtime/create-engine";
import type { SectionOf } from "@/app/(ui)/section-engine/core/block-renderer.types";

type Declared = "paragraph" | "formulas";

const paragraph = jest.fn(() => <p>Rendu déclaré</p>);
const { SectionBlockLoader } = createSectionEngine<Declared>({ paragraph, formulas: () => null });

const section: SectionOf<Declared> = {
    id: "resume",
    label: "Résumé",
    icon: () => null,
    cols: 2,
    blocks: [
        { type: "paragraph", items: [{ type: "text", content: "x" }] },
        { type: "formulas", formulas: [] },
    ],
};

describe("createSectionEngine", () => {
    beforeEach(() => paragraph.mockClear());

    it("affiche chaque bloc avec le rendu déclaré pour son type", () => {
        render(<SectionBlockLoader section={section} params={{ legislature: 17 }} />);

        expect(screen.getByText("Rendu déclaré")).toBeInTheDocument();
        expect(paragraph).toHaveBeenCalledWith(expect.objectContaining({ block: section.blocks[0], params: { legislature: 17 } }));
    });

    it("branche les extensions de l'application : mesure de la section et du bloc, lien du bloc", async () => {
        const measureSection = jest.fn((_id: string, gatewayFn) => gatewayFn);
        const engine = createSectionEngine<Declared>({ paragraph, formulas: () => null }, {
            measureSection,
            BlockProfiler: ({ type, id, children }) => <div data-testid={`${type}|${id}`}>{children}</div>,
            useBlockLink: (blockId, comprendre) => (comprendre ? <a href="#m">{`${blockId} : ${comprendre}`}</a> : null),
        });
        const gatewayFn = jest.fn().mockResolvedValue({});
        const blocks: SectionOf<Declared>["blocks"] = [
            { type: "paragraph", dataId: "recit", render: () => [], comprendre: "presence-par-mois" },
            { type: "paragraph", items: [] },
        ];

        render(<engine.SectionBlockLoader section={{ ...section, blocks, gatewayFn }} params={{}} />);

        await waitFor(() => expect(gatewayFn).toHaveBeenCalledTimes(1));
        expect(measureSection).toHaveBeenCalledWith("resume", gatewayFn);
        expect(screen.getByTestId("paragraph|recit")).toHaveTextContent("Rendu déclaré");
        expect(screen.getByRole("link").parentElement).toHaveClass("relative");
        expect(screen.getByRole("link")).toHaveTextContent("recit : presence-par-mois");
        expect(screen.getByTestId("paragraph|texte").parentElement).not.toHaveClass("relative");
    });

    it("refuse à la compilation un graphique sans page de méthodologie", () => {
        // @ts-expect-error `inconnu` n'est pas un identifiant déclaré par le site
        const block: SectionOf<Declared>["blocks"][number] = { type: "paragraph", items: [], comprendre: "inconnu" };
        expect(block).toBeDefined();
    });

    it("refuse à la compilation une section qui utilise un bloc non déclaré", () => {
        const withTable = { ...section, blocks: [{ type: "table" as const, id: "t", columns: [] }] };
        // @ts-expect-error le bloc `table` n'est pas déclaré dans ce moteur
        const element = <SectionBlockLoader section={withTable} params={{}} />;
        expect(element).toBeDefined();
    });
});
