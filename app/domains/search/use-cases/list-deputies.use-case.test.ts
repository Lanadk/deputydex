/** @jest-environment node */
import type { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";
import { listDeputiesUseCase } from "@/app/domains/search/use-cases/list-deputies.use-case";

const person = (id: string, gender: "F" | "M", department: string, job: string, birthDate: string) => ({
    id,
    firstName: id,
    lastName: id,
    currentGroup: "LFI-NFP",
    groupCodes: ["LFI-NFP"],
    gender,
    birthDate,
    jobs: [job],
    departments: [department],
});
const lexicon: LexiconEntity = {
    ministries: [],
    deputies: [
        person("A", "F", "Nord", "Agricultrice", "1990-01-01"),
        person("B", "M", "Somme", "Avocat", "1950-01-01"),
    ],
    groups: [
        {
            id: "lfi",
            label: "La France insoumise",
            codes: ["LFI-NFP"],
            currentCode: "LFI-NFP",
            aliases: [{ text: "LFI", match: "any", unless: [] }],
        },
    ],
};
const sitting = [
    { uid: "A", prenom: "Ana", nom: "A", groupe_code: "LFI-NFP", groupe_label: null, photo_path: null },
    { uid: "B", prenom: "Bo", nom: "B", groupe_code: "RN", groupe_label: null, photo_path: null },
];
const read = (query: string) => interpretQueryUseCase(query, lexicon, new Date("2026-12-27T12:00:00Z"));

describe("a list of deputies", () => {
    it.each([
        ["Liste des députés LFI ?", ["Ana A"]],
        ["députés LFI", ["Ana A"]],
        ["qui sont les députés LFI", ["Ana A"]],
        ["combien de députés LFI", ["Ana A"]],
        ["liste des députés", ["Ana A", "Bo B"]],
        ["liste des femmes députées", ["Ana A"]],
        ["combien de femmes", ["Ana A"]],
        ["les députés du Nord", ["Ana A"]],
        ["députés agriculteurs", ["Ana A"]],
        ["les députés de plus de 60 ans", ["Bo B"]],
    ])("« %s »", (query, names) => {
        const { roster, groups, criteria, charts } = read(query);

        expect(roster).toBe(true);
        expect(charts).toEqual([]);
        const list = listDeputiesUseCase(sitting, lexicon.deputies, { groups, criteria });
        expect(list.people.map((found) => found.name)).toEqual(names);
    });

    it.each(["députés LFI sur les pesticides", "les questions des députés LFI", "quels députés de LFI a voté"])(
        "is not asked by « %s »",
        (query) => {
            expect(read(query).roster).toBe(false);
        },
    );

    it("says how many and on what", () => {
        const { groups, criteria } = read("liste des députés LFI");

        expect(listDeputiesUseCase(sitting, lexicon.deputies, { groups, criteria }).answer).toBe(
            "1 député en mandat : groupe La France insoumise.",
        );
    });
});
