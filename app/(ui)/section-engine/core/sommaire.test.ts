import { Gauge } from "lucide-react";
import { blockAnchors, sommaireSections } from "@/app/(ui)/section-engine/core/sommaire";
import type { PageSection } from "@/app/(ui)/section-engine/core/page-section.types";

const graphique = (title: string): PageSection["blocks"][number] => ({ type: "chart", config: { id: title, title, theme: "questions", displayType: "bar" } });
const texte = { type: "paragraph" as const, items: [] };
const section = (blocks: PageSection["blocks"]): PageSection => ({ id: "s", label: "Section", icon: Gauge, cols: 4, blocks });

describe("sommaire des sections", () => {
    it("fait une sous-entrée par bloc titré, à sa place dans la section", () => {
        expect(blockAnchors(section([texte, graphique("Un"), graphique("Deux")]))).toEqual([
            { index: 1, id: "s-bloc-1", label: "Un" },
            { index: 2, id: "s-bloc-2", label: "Deux" },
        ]);
    });

    it("n'en fait pas pour un seul sous-thème", () => {
        expect(sommaireSections([section([texte, graphique("Un")])])[0]!.children).toEqual([]);
    });
});
