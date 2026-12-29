import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";

describe("isUnknownEntity", () => {
    it("answers 404 when the entity never existed in any legislature", () => {
        expect(isUnknownEntity([])).toBe(true);
    });

    it("does not answer 404 when the entity existed in at least one legislature (even an old one)", () => {
        expect(isUnknownEntity([16])).toBe(false);
        expect(isUnknownEntity([16, 17])).toBe(false);
    });

    it("never turns a failed read into a 404", () => {
        expect(isUnknownEntity(null)).toBe(false);
    });
});
