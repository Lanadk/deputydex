import { maxBy, minBy } from "@/app/_shared/utils/max-by";

describe("maxBy / minBy", () => {
    const items = [{ id: "a", v: 2 }, { id: "b", v: 5 }, { id: "c", v: 5 }, { id: "d", v: 1 }];

    it("plus grand et plus petit score, le premier en cas d'égalité", () => {
        expect(maxBy(items, (i) => i.v)?.id).toBe("b");
        expect(minBy(items, (i) => i.v)?.id).toBe("d");
        expect(minBy([{ id: "x", v: 1 }, { id: "y", v: 1 }], (i) => i.v)?.id).toBe("x");
    });

    it("liste vide : undefined", () => {
        expect(maxBy([], (i: number) => i)).toBeUndefined();
        expect(minBy([], (i: number) => i)).toBeUndefined();
    });
});