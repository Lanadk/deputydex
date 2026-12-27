import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";
import { parseSearchFilters } from "@/app/domains/search/filters/search.filters";

/* Les mots à double sens et les tournures relevés sur la vraie recherche. */

const group = (code: string, label: string, alias: string, unless: string[] = []) => ({
    id: code,
    label,
    codes: [code],
    currentCode: code,
    aliases: [{ text: alias, match: "any" as const, unless }],
});
const lexicon = {
    ministries: [],
    groups: [
        group("EPR", "Ensemble pour la République", "EPR", ["nucléaire", "réacteur"]),
        group("RN", "Rassemblement National", "RN"),
    ],
    deputies: [
        {
            id: "PA1",
            firstName: "Gabriel",
            lastName: "Attal",
            currentGroup: "EPR",
            groupCodes: ["EPR"],
            gender: "M" as const,
            birthDate: "1989-03-16",
            jobs: [],
            departments: [],
        },
    ],
};
const now = new Date("2026-12-27T12:00:00Z");
const read = (query: string) => interpretQueryUseCase(query, lexicon, now);
const groupsOf = (query: string) => read(query).groups.map(({ id }) => id);

describe("EPR, le réacteur ou le groupe", () => {
    it.each([
        "EPR",
        "les EPR",
        "le réacteur EPR",
        "nucléaire EPR",
        "construction d'un EPR",
        "nouveaux EPR",
        "l'EPR de Penly",
        "amendements sur l'EPR",
        "questions sur les EPR",
    ])("« %s » : les mots sont cherchés", (query) => {
        expect(groupsOf(query)).toEqual([]);
        expect(read(query).text).toMatch(/EPR/);
    });

    it.each([
        "groupe EPR",
        "députés EPR",
        "amendements EPR sur le nucléaire",
        "votes des EPR sur le budget",
        "EPR sur les pesticides",
        "que dit EPR sur l'école",
    ])("« %s » : le groupe", (query) => {
        expect(groupsOf(query)).toEqual(["EPR"]);
    });

    it("propose la fiche du groupe à qui tape le sigle seul", () => {
        expect(read("EPR").destinations.map(({ href }) => href)).toContain("/groupes/EPR");
    });
});

describe("RN, la route ou le parti", () => {
    it.each(["la RN 7", "route RN 10"])("« %s » : la route", (query) => {
        expect(groupsOf(query)).toEqual([]);
    });

    it.each(["RN", "vote du RN sur les retraites"])("« %s » : le parti", (query) => {
        expect(groupsOf(query)).toEqual(["RN"]);
    });
});

describe("un député par son seul nom", () => {
    it.each(["qu'a dit Attal sur le nucléaire", "amendements de Attal", "Attal a déposé quoi sur l'école"])(
        "« %s »",
        (query) => {
            expect(read(query).deputy?.id).toBe("PA1");
        },
    );
});

describe("dates, sort et tournures", () => {
    const criteria = (query: string) => Object.assign({}, ...read(query).detections.map((found) => found.criteria));

    it("lit l'année après « de »", () => {
        expect(criteria("scrutins de 2025 sur l'immigration")).toMatchObject({ since: Date.UTC(2025, 0, 1) / 1000 });
        expect(read("scrutins de 2025 sur l'immigration").text).toBe("immigration");
    });

    it("lit le sort en fin de phrase", () => {
        expect(criteria("amendements sur l'eau adoptés")).toMatchObject({ kind: "amendments", outcome: "adopted" });
        expect(criteria("amendements sur les enfants adoptés").outcome).toBeUndefined();
    });

    it.each([
        ["débat à l'assemblée sur la fin de vie", "speeches"],
        ["ce qui a été voté sur le logement", "ballots"],
    ])("« %s » : %s", (query, kind) => {
        expect(criteria(query).kind).toBe(kind);
    });
});

describe("tous les mots d'abord", () => {
    async function strategies(total: number) {
        const overview = jest.fn().mockResolvedValue({ sections: [{ kind: "dossiers", total, hits: [] }], facets: {} });
        await searchUseCase(
            {
                overview,
                search: async () => ({ hits: [], total: 0, facets: {} }),
                getDossierTitle: async () => null,
                countPeople: async () => [],
            },
            { getLexicon: async () => lexicon },
            { getRates: async () => [], getLegislatures: async () => [17] },
            { getDeputesList: async () => [] },
            parseSearchFilters({ q: "loi Duplomb" }),
            now,
        );
        return overview.mock.calls.map(([asked]) => asked.allWords);
    }

    it("s'y tient dès qu'un contenu les porte", async () => {
        expect(await strategies(3)).toEqual([true]);
    });

    it("n'en abandonne que si rien ne les porte tous", async () => {
        expect(await strategies(0)).toEqual([true, false]);
    });
});