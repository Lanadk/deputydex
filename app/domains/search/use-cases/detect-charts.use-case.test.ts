/** @jest-environment node */
import type { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const lexicon: LexiconEntity = {
    ministries: [],
    groups: [
        {
            id: "RN",
            label: "Rassemblement National",
            codes: ["RN"],
            currentCode: "RN",
            aliases: [{ text: "RN", match: "any", unless: [] }],
        },
    ],
    deputies: [
        {
            id: "PA720",
            firstName: "Marine",
            lastName: "Le Pen",
            currentGroup: "RN",
            groupCodes: ["RN"],
            gender: "F",
            birthDate: "1968-08-05",
            jobs: [],
            departments: ["Pas-de-Calais"],
        },
    ],
};

const read = (query: string) => interpretQueryUseCase(query, lexicon, new Date("2026-12-27T12:00:00Z"));

describe("charts asked in a sentence", () => {
    it.each(["Taux de présence de Marine Le Pen", "taux de presence de Marine le peine"])(
        "shows the presence of the deputy (%s)",
        (query) => {
            const { charts, text, notices } = read(query);

            expect(charts).toEqual([
                { scope: "deputy", id: "PA720", name: "Marine Le Pen", sections: ["presence-synthese"] },
            ]);
            expect(text).toBe("");
            expect(notices).toEqual([]);
        },
    );

    it("shows the sections of a group, and of the Assembly without any name", () => {
        expect(read("cohésion du RN").charts).toMatchObject([
            { scope: "group", id: "RN", sections: ["votes-cohesion"] },
        ]);
        expect(read("parité à l'Assemblée").charts).toMatchObject([{ scope: "assembly", id: "femmes-assemblee" }]);
    });

    it("searches the texts when the sentence has another subject", () => {
        expect(read("Marine Le Pen sur la présence de l'ours").charts).toEqual([]);
        expect(read("amendements sur les pesticides").charts).toEqual([]);
    });
});
