import { toBadgeCaseItems } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/badges";

const badge = (shape: string, earnedOn: string | null) => ({ id: "writer", label: "Plume", description: "Règle", shape, earnedOn });

describe("toBadgeCaseItems", () => {
    it("badge obtenu : sa date en toutes lettres", () => {
        expect(toBadgeCaseItems([badge("feuille", "2024-10-03")])).toEqual([
            { id: "writer", variant: "feuille", label: "Plume", description: "Règle", earnedOn: "3 octobre 2024" },
        ]);
    });

    it("badge pas encore obtenu : verrouillé ; forme inconnue : étoile", () => {
        expect(toBadgeCaseItems([badge("inconnue", null)])).toEqual([
            { id: "writer", variant: "etoile", label: "Plume", description: "Règle", locked: true },
        ]);
    });
});
