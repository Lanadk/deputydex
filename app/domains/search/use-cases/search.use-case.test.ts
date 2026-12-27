import { isErr, isOk } from "@/app/_shared/result-pattern/result";
import { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import { parseSearchFilters, SearchFilters } from "@/app/domains/search/filters/search.filters";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import { periodStart, searchUseCase } from "@/app/domains/search/use-cases/search.use-case";

const hit: SearchHitEntity = {
    id: "Q1",
    kind: "questions",
    title: "\u0002Pollution\u0003 des rivières",
    excerpt: "…les nitrates",
    category: "QE",
    author: "Ada Martin",
    groupCodes: ["ABC"],
    legislature: 17,
    date: 1704153600,
    answered: false,
    results: [],
    copies: null,
    votes: null,
    position: null,
    companionPosition: null,
    url: "/debats/question/Q1",
};

const filtersFor = (query: string, page = 1): SearchFilters => ({
    ...parseSearchFilters({ q: query }),
    page,
});

const repositoryWith = (search: ISearchRepository["search"]): ISearchRepository => ({
    search,
    // La vue d'ensemble voit les mêmes critères et les mêmes résultats, rangés dans une section.
    overview: async (criteria) => {
        const { hits, total, facets } = await search({ ...criteria });
        return { sections: [{ kind: "questions", hits, total }], facets };
    },
    getDossierTitle: async () => "Fin de vie",
    countPeople: async () => [],
});

const lexicon = {
    ministries: ["Intérieur"],
    groups: [
        {
            id: "EPR",
            label: "Ensemble",
            codes: ["EPR"],
            currentCode: "EPR",
            aliases: [{ text: "EPR", match: "any" as const, unless: [] }],
        },
    ],
    deputies: [
        {
            id: "PA1",
            firstName: "Ada",
            lastName: "Martin",
            currentGroup: "EPR",
            groupCodes: ["EPR"],
            gender: "F" as const,
            birthDate: "1996-01-01",
            jobs: [],
            departments: ["Nord"],
        },
    ],
};
const lexiconRepository: ISearchLexiconRepository = {
    getLexicon: async () => lexicon,
};
const presenceRepository = { getRates: async () => [], getLegislatures: async () => [16, 17] };
const deputeListRepository = { getDeputesList: async () => [] };
const found = { hits: [hit], total: 21, facets: {} };

describe("searchUseCase", () => {
    it("keeps the deputy of the sentence as the subject, and narrows with a second one", async () => {
        const search = jest.fn<ReturnType<ISearchRepository["search"]>, Parameters<ISearchRepository["search"]>>(
            async () => found,
        );
        const [first] = lexicon.deputies;
        const two = { ...lexicon, deputies: [...lexicon.deputies, { ...first!, id: "PA2", lastName: "Durand" }] };

        await searchUseCase(
            repositoryWith(search),
            { getLexicon: async () => two },
            presenceRepository,
            deputeListRepository,
            parseSearchFilters({ q: "Ada Martin", deputy: "PA2", with: "PA2", vote: "different", group: "EPR" }),
        );

        expect(search).toHaveBeenCalledWith(
            expect.objectContaining({
                actorUids: ["PA1"],
                companion: "PA2",
                vote: "different",
                groupCodes: [],
                kinds: ["ballots"],
            }),
        );
    });

    it("applies the outcome chosen in the filters", async () => {
        const search = jest.fn<ReturnType<ISearchRepository["search"]>, Parameters<ISearchRepository["search"]>>(
            async () => found,
        );

        await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            { ...filtersFor("eau"), outcome: "rejected" },
        );

        expect(search).toHaveBeenCalledWith(
            expect.objectContaining({ outcome: "rejected", kinds: ["amendments", "ballots"] }),
        );
    });

    it("groups the first results of each content when none is chosen", async () => {
        const repository = repositoryWith(async () => found);

        const result = await searchUseCase(
            repository,
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filtersFor("pollution"),
        );

        expect(isOk(result) && result.data).toMatchObject({
            items: [],
            total: 21,
            pageCount: 1,
            sections: [{ kind: "questions", total: 21, items: [{ id: "Q1" }] }],
        });
    });    it("lists the amendments and ballots of a dossier without any word", async () => {
        const search = jest.fn<ReturnType<ISearchRepository["search"]>, Parameters<ISearchRepository["search"]>>(
            async () => found,
        );

        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            parseSearchFilters({ dossier: "DLR5L17N51234" }),
        );

        expect(search).toHaveBeenCalledWith(
            expect.objectContaining({
                text: "",
                dossier: "DLR5L17N51234",
                kinds: ["amendments", "ballots"],
                sort: "recent",
            }),
        );
        expect(isOk(result) && result.data).toMatchObject({
            dossier: { uid: "DLR5L17N51234", title: "Fin de vie" },
            interpretation: null,
        });
    });

    it("ignores a dossier number that is not one", () => {
        expect(parseSearchFilters({ dossier: 'DLR" OR 1' }).dossier).toBeNull();
    });    it("maps the hits and computes the pagination", async () => {
        const repository = repositoryWith(async () => found);

        const result = await searchUseCase(
            repository,
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            { ...filtersFor("pollution", 2), kind: "questions" },
        );

        expect(isOk(result) && result.data).toMatchObject({
            total: 21,
            page: 2,
            pageSize: 10,
            pageCount: 3,
        });
        expect(isOk(result) && result.data.items[0]).toMatchObject({
            title: [
                { text: "Pollution", match: true },
                { text: " des rivières", match: false },
            ],
            excerpt: [{ text: "…les nitrates", match: false }],
            groupCode: "ABC",
            date: "2024-01-02",
        });
    });

    it("does not query the engine when there is nothing to search", async () => {
        const search = jest.fn();

        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filtersFor(""),
        );

        expect(isOk(result) && result.data).toMatchObject({
            items: [],
            total: 0,
            pageCount: 1,
        });
        expect(search).not.toHaveBeenCalled();
    });

    it("turns an engine failure into DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = repositoryWith(async () => {
            throw new Error("down");
        });

        const result = await searchUseCase(
            repository,
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filtersFor("eau"),
        );

        expect(isErr(result) && result.error).toBe("DB_ERROR");
    });
});

describe("searchUseCase, understanding the query", () => {
    const run = async (changes: Partial<SearchFilters>, authors: { value: string; count: number }[] = []) => {
        const search = jest.fn().mockResolvedValue({ ...found, facets: { authors } });
        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            {
                ...filtersFor(""),
                ...changes,
            },
        );
        return {
            criteria: search.mock.calls[0]?.[0],
            data: isOk(result) ? result.data : undefined,
        };
    };

    it("filters on the group named in the sentence and ranks the deputies", async () => {
        const { criteria, data } = await run({ query: "Quels députés EPR sur l'eau" }, [
            { value: "PA1", count: 4 },
            { value: "PA999", count: 2 },
        ]);

        expect(criteria).toMatchObject({
            text: "eau",
            groupCodes: ["EPR"],
            actorUids: null,
            facets: ["authors"],
        });
        expect(data?.interpretation).toMatchObject({
            groups: [{ id: "EPR", label: "Ensemble" }],
            text: "eau",
        });
        expect(data?.topDeputies).toEqual([{ uid: "PA1", count: 4, name: "Ada Martin", group: "EPR" }]);
    });

    it("searches the words as typed when asked to", async () => {
        const { criteria, data } = await run({
            query: "Quels députés EPR",
            literal: true,
        });

        expect(criteria).toMatchObject({
            text: "Quels députés EPR",
            groupCodes: [],
            facets: [],
        });
        expect(data?.interpretation).toBeNull();
    });

    it("lets the chosen filters win", async () => {
        const { criteria } = await run({
            query: "eau",
            group: "EPR",
            deputy: "PA1",
        });

        expect(criteria).toMatchObject({
            text: "eau",
            groupCodes: ["EPR"],
            actorUids: ["PA1"],
        });
    });
});

describe("searchUseCase, dates and kinds read in the sentence", () => {
    const run = async (changes: Partial<SearchFilters>) => {
        const search = jest.fn().mockResolvedValue(found);
        const now = new Date("2026-12-27T12:00:00Z");
        const filters = { ...filtersFor(""), ...changes };
        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filters,
            now,
        );
        return {
            criteria: search.mock.calls[0]?.[0],
            data: isOk(result) ? result.data : undefined,
        };
    };

    it("applies them and says so", async () => {
        const { criteria, data } = await run({
            query: "questions écrites sans réponse sur l'eau en 2025",
        });

        expect(criteria).toMatchObject({
            text: "eau",
            type: "QE",
            answered: false,
            since: Date.UTC(2025, 0, 1) / 1000,
            until: Date.UTC(2025, 11, 31) / 1000,
        });
        expect(data?.interpretation?.labels).toEqual(["questions écrites", "sans réponse", "en 2025"]);
    });

    it("lets the chosen filters win", async () => {
        const { criteria, data } = await run({
            query: "questions écrites eau en 2025",
            type: "QG",
            period: "month",
        });

        expect(criteria).toMatchObject({ type: "QG", until: null });
        expect(data?.interpretation?.labels).toEqual([]);
    });
});

describe("searchUseCase, authors and breakdowns", () => {
    const run = async (query: string, facets = {}) => {
        const search = jest.fn().mockResolvedValue({ ...found, facets });
        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filtersFor(query),
        );
        return { search, data: isOk(result) ? result.data : undefined };
    };

    it("filters on the authors matching the criteria", async () => {
        const { search, data } = await run("députés du Nord sur les loups");

        expect(search.mock.calls[0]?.[0]).toMatchObject({ text: "loups", actorUids: ["PA1"] });
        expect(data?.interpretation?.labels).toEqual(["Nord"]);
    });

    it("does not query the engine when no deputy matches", async () => {
        const { search, data } = await run("députés agriculteurs sur les loups");

        expect(search).not.toHaveBeenCalled();
        expect(data?.total).toBe(0);
        expect(data?.interpretation?.labels).toEqual(["agriculteurs"]);
    });

    it("adds up the codes of a family in the breakdown by group", async () => {
        const { data } = await run("quels groupes parlent des loups", { groups: [{ value: "EPR", count: 3 }] });

        expect(data?.breakdowns).toEqual([{ title: "Par groupe", rows: [{ label: "Ensemble", count: 3 }] }]);
    });
});

describe("searchUseCase, the legislature behind a year", () => {
    const run = async (query: string) => {
        const search = jest.fn().mockResolvedValue(found);
        const now = new Date("2026-12-27T12:00:00Z");
        const result = await searchUseCase(
            repositoryWith(search),
            lexiconRepository,
            presenceRepository,
            deputeListRepository,
            filtersFor(query),
            now,
        );
        return isOk(result) ? result.data.interpretation : null;
    };

    it.each([
        ["eau en 2023", 16],
        ["eau en 2024", 17],
        ["eau en 2025", 17],
    ])("reads it in « %s »", async (query, legislature) => {
        expect((await run(query))?.legislature).toBe(legislature);
    });

    it("needs no change once an older legislature is loaded", async () => {
        const loaded = jest.spyOn(presenceRepository, "getLegislatures").mockResolvedValueOnce([15, 16, 17]);

        expect((await run("eau en 2018"))?.notices).toEqual([]);
        loaded.mockRestore();
    });

    it("says when the legislature of that year is not loaded", async () => {
        const read = await run("eau en 2018");

        expect(read?.legislature).toBe(15);
        expect(read?.notices).toEqual(["les législatures dont les données ne sont pas chargées"]);
    });
});

describe("periodStart", () => {
    const now = new Date("2024-01-31T15:00:00Z");

    it("counts back whole days from midnight UTC", () => {
        expect(periodStart("month", now)).toBe(Date.parse("2024-01-01T00:00:00Z") / 1000);
        expect(periodStart("year", now)).toBe(Date.parse("2023-01-31T00:00:00Z") / 1000);
        expect(periodStart("two-years", now)).toBe(Date.parse("2022-01-31T00:00:00Z") / 1000);
        expect(periodStart("all", now)).toBeNull();
    });
});

describe("parseSearchFilters", () => {
    const defaults = {
        sort: "relevance",
        period: "all",
        kind: null,
        type: null,
        legislature: null,
        answered: null,
        group: null,
        deputy: null,
        literal: false,
    };

    it("reads the filters and ignores unknown values", () => {
        expect(
            parseSearchFilters({
                sort: "recent",
                period: "year",
                type: "QG",
                legislature: "17",
                answered: "no",
            }),
        ).toMatchObject({
            sort: "recent",
            period: "year",
            type: "QG",
            legislature: 17,
            answered: false,
        });
        expect(
            parseSearchFilters({
                sort: "x",
                period: "x",
                type: "x",
                legislature: "17 OR 1",
                answered: "x",
            }),
        ).toMatchObject(defaults);
    });

    it("trims and bounds the query", () => {
        expect(parseSearchFilters({ q: "  eau  ", page: "3" })).toMatchObject({
            query: "eau",
            page: 3,
        });
        expect(parseSearchFilters({ q: "a".repeat(500), page: null }).query).toHaveLength(200);
    });

    it.each([null, "0", "-1", "1.5", "abc"])("falls back to page 1 for %s", (page) => {
        expect(parseSearchFilters({ q: null, page })).toEqual(filtersFor(""));
    });

    it("bounds the page", () => {
        expect(parseSearchFilters({ q: "eau", page: "999999" }).page).toBe(1000);
    });
});
