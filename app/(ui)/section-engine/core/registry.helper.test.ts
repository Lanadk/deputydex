import { makeRegistryHelper } from "@/app/(ui)/section-engine/core/registry.helper";

const registry: Record<string, { label: string }> = {
    bar: { label: "Bar chart" },
    pie: { label: "Pie chart" },
};

describe("makeRegistryHelper", () => {
    it("returns the entry matching the given id, with its id", () => {
        const getEntry = makeRegistryHelper(registry, "charts");
        expect(getEntry("pie")).toEqual({ id: "pie", label: "Pie chart" });
    });

    it("keeps the literal id and entry type of a registry declared with satisfies", () => {
        const typed = { bar: { displayType: "bar" } } satisfies Record<string, { displayType: "bar" | "pie" }>;
        const entry: { id: "bar"; displayType: "bar" } = makeRegistryHelper(typed, "charts")("bar");
        expect(entry).toEqual({ id: "bar", displayType: "bar" });

        // @ts-expect-error id absent du registry
        expect(() => makeRegistryHelper(typed, "charts")("pie")).toThrow();
    });

    it("throws a descriptive error listing the available ids when the id is not found", () => {
        const getEntry = makeRegistryHelper(registry, "charts");

        expect(() => getEntry("scatter")).toThrow(
            '[charts] Entrée introuvable : "scatter".\n' + 'Ids disponibles : "bar", "pie"'
        );
    });

    it("does not treat inherited properties as entries", () => {
        const getEntry = makeRegistryHelper(registry, "charts");
        expect(() => getEntry("toString")).toThrow('[charts] Entrée introuvable : "toString".');
    });

    it("reports an empty registry explicitly rather than an empty id list", () => {
        const getEntry = makeRegistryHelper({} as Record<string, object>, "charts");

        expect(() => getEntry("anything")).toThrow(
            '[charts] Entrée introuvable : "anything".\n' + 'Ids disponibles : (registre vide)'
        );
    });
});
