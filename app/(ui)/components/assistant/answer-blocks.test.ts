import { toBlocks } from "@/app/(ui)/components/assistant/answer-blocks";

it("réunit les lignes en paragraphes, listes et tableaux", () => {
    expect(toBlocks("Un.\nDeux.\n\nTrois.\n- a\n\n- b\n\n| Groupe | Camp |\n|---|:--|\n| RN | Favorable |\nFin.")).toEqual([
        { kind: "paragraph", lines: ["Un.", "Deux."] },
        { kind: "paragraph", lines: ["Trois."] },
        { kind: "list", lines: ["a", "b"] },
        { kind: "table", rows: [["Groupe", "Camp"], ["RN", "Favorable"]] },
        { kind: "paragraph", lines: ["Fin."] },
    ]);
});