import { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const group = (id: string, match: "any" | "uppercase" | "cue", names: string[] = [], unless: string[] = []) => ({
    id,
    label: id,
    codes: [id],
    aliases: [{ text: id, match, unless }, ...names.map((text) => ({ text, match: "any" as const, unless }))],
});

const deputy = (id: string, firstName: string, lastName: string) => ({
    id,
    firstName,
    lastName,
    currentGroup: "EPR",
    groupCodes: ["EPR"],
});

const lexicon: LexiconEntity = {
    groups: [
        group("EPR", "any", ["ensemble pour la république"], ["flamanville", "nucléaire"]),
        group("NI", "uppercase", ["non inscrits"]),
        group("SOC", "uppercase", ["socialistes"]),
        group("HOR", "cue"),
    ],
    deputies: [
        deputy("PA1", "Gabriel", "Attal"),
        deputy("PA2", "Yaël", "Braun-Pivet"),
        deputy("PA3", "Jean", "Petit"),
        deputy("PA4", "Anne", "Martin"),
        deputy("PA5", "Paul", "Martin"),
    ],
};

const interpret = (query: string) => {
    const { groups, deputy: found, ...rest } = interpretQueryUseCase(query, lexicon);
    return { ...rest, groups: groups.map((g) => g.id), deputy: found?.id ?? null };
};

describe("interpretQueryUseCase", () => {
    it("turns « quels députés de EPR a voté » into a group filter, and says votes are not covered", () => {
        expect(interpret("Quel députés de EPR a voté")).toEqual({
            text: "",
            groups: ["EPR"],
            deputy: null,
            wantsDeputies: true,
            notices: ["votes"],
        });
    });

    it("keeps the subject of the question", () => {
        expect(interpret("Quels députés socialistes ont travaillé sur les pesticides ?")).toMatchObject({
            text: "pesticides",
            groups: ["SOC"],
            wantsDeputies: true,
            notices: [],
        });
    });

    it.each([
        ["Gabriel Attal retraites", "PA1", "retraites"],
        ["attal gabriel", "PA1", ""],
        ["questions de Yaël Braun Pivet sur l'école", "PA2", "école"],
        ["députée Braun-Pivet", "PA2", ""],
    ])("recognises the deputy in « %s »", (query, uid, text) => {
        expect(interpret(query)).toMatchObject({ deputy: uid, text });
    });

    it("reads several groups", () => {
        expect(interpret("retraites EPR et socialistes").groups.sort()).toEqual(["EPR", "SOC"]);
    });

    it.each([
        "réacteur EPR de Flamanville",
        "le petit commerce",
        "Attal",
        "ni les communes ni les départements",
        "les nouveaux horizons de la filière",
        "député Martin",
        "droit de vote des étrangers",
    ])("leaves « %s » as typed", (query) => {
        expect(interpret(query)).toEqual({
            text: query,
            groups: [],
            deputy: null,
            wantsDeputies: false,
            notices: [],
        });
    });

    it("accepts an ambiguous code written in capitals or announced", () => {
        expect(interpret("NI agriculture").groups).toEqual(["NI"]);
        expect(interpret("députés hor agriculture").groups).toEqual(["HOR"]);
    });

    it("does not interpret what is between quotes", () => {
        expect(interpret('"les socialistes" EPR')).toMatchObject({ groups: ["EPR"], text: '"les socialistes"' });
    });
});
