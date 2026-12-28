import React from "react";
import { render, screen } from "@testing-library/react";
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

    it("refuse à la compilation une section qui utilise un bloc non déclaré", () => {
        const withTable = { ...section, blocks: [{ type: "table" as const, id: "t", columns: [] }] };
        // @ts-expect-error le bloc `table` n'est pas déclaré dans ce moteur
        const element = <SectionBlockLoader section={withTable} params={{}} />;
        expect(element).toBeDefined();
    });
});
