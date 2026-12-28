import { latestNonInscritCode, withoutTechnicalGroup } from "@/app/domains/assistant/non-inscrits";

const NON_INSCRITS = { id: "NI", codes: ["NI", "NI-16", "NI-17"], currentCode: "NI" };

it("trouve les non-inscrits de la dernière législature", () => {
    expect(latestNonInscritCode([{ id: "RN", codes: ["RN"] }, NON_INSCRITS])).toBe("NI-17");
    expect(latestNonInscritCode([{ id: "RN", codes: ["RN"] }])).toBeNull();
});

it("remplace le groupe technique, et lui seul", () => {
    expect(withoutTechnicalGroup(NON_INSCRITS, "NI-17")).toEqual({ id: "NI", codes: ["NI-16", "NI-17"], currentCode: "NI-17" });
    expect(withoutTechnicalGroup({ id: "PA1", currentGroup: "NI" }, "NI-17")).toEqual({ id: "PA1", currentGroup: "NI-17" });
    expect(withoutTechnicalGroup({ id: "PA2", currentGroup: "RN" }, "NI-17")).toEqual({ id: "PA2", currentGroup: "RN" });
});