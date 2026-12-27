/** @jest-environment node */
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";
import { meilisearchSearchRepository } from "@/app/infrastructure/search/repositories/meilisearch-search.repository";

const criteria = (changes: Partial<SearchCriteria> = {}): SearchCriteria => ({
    text: "eau",
    page: 1,
    sort: "relevance",
    since: null,
    type: null,
    legislature: null,
    answered: null,
    groupCodes: [],
    until: null,
    actorUids: null,
    ministries: [],
    facets: [],
    ...changes,
});

const document = {
    id: "Q1",
    type: "question",
    title: "Pollution",
    text: "Texte complet",
    category: "QE",
    author: null,
    groupCodes: [],
    until: null,
    legislature: 17,
    date: null,
    answered: false,
    url: "/debats/question/Q1",
    _formatted: { title: "\u0002Pollution\u0003", text: "…extrait" },
};

describe("meilisearchSearchRepository", () => {
    const env = process.env;

    beforeEach(() => {
        process.env = { ...env, MEILI_URL: "http://engine", MEILI_SEARCH_KEY: "key" };
    });

    afterEach(() => {
        process.env = env;
        jest.restoreAllMocks();
    });

    it("asks for one page and returns the highlighted hits", async () => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(new Response(JSON.stringify({ hits: [document], totalHits: 1 })));

        const result = await meilisearchSearchRepository.search(criteria({ text: "pollution", page: 2 }));

        expect(result.total).toBe(1);
        expect(result.hits[0]).toMatchObject({ title: "\u0002Pollution\u0003", excerpt: "…extrait" });
        expect(result.hits[0]).not.toHaveProperty("_formatted");
        const [url, init] = fetchMock.mock.calls[0] ?? [];
        expect(url).toBe("http://engine/indexes/questions/search");
        expect(JSON.parse(String(init?.body))).toMatchObject({ q: "pollution", page: 2, hitsPerPage: 10 });
    });

    it.each([
        ["recent", "date:desc"],
        ["oldest", "date:asc"],
    ] as const)("sorts by date (%s) and applies the filters", async (sort, expected) => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(new Response(JSON.stringify({ hits: [], totalHits: 0 })));

        await meilisearchSearchRepository.search(
            criteria({ sort, since: 100, type: "QG", legislature: 17, answered: false }),
        );

        expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
            sort: [expected],
            matchingStrategy: "all",
            filter: ["date >= 100", "category = QG", "legislature = 17", "answered = false"],
        });
    });

    it("filters on groups and deputy and counts the authors", async () => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(
                new Response(
                    JSON.stringify({ hits: [], totalHits: 0, facetDistribution: { actorUids: { PA1: 1, PA2: 5 } } }),
                ),
            );

        const result = await meilisearchSearchRepository.search(
            criteria({
                groupCodes: ["SOC", "SOC-NUPES"],
                actorUids: ["PA1"],
                ministries: ["Justice"],
                facets: ["authors"],
            }),
        );

        expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
            filter: ['groupCodes IN ["SOC","SOC-NUPES"]', 'actorUids IN ["PA1"]', 'ministry IN ["Justice"]'],
            facets: ["actorUids"],
        });
        expect(result.facets.authors).toEqual([
            { value: "PA2", count: 5 },
            { value: "PA1", count: 1 },
        ]);
    });

    it("throws with the cause when the engine refuses", async () => {
        jest.spyOn(global, "fetch").mockResolvedValue(new Response("nope", { status: 500 }));

        await expect(meilisearchSearchRepository.search(criteria())).rejects.toMatchObject({
            message: "Failed to search",
            cause: expect.objectContaining({ message: "Search engine answered 500" }),
        });
    });

    it("throws when the engine is not configured", async () => {
        delete process.env.MEILI_URL;

        await expect(meilisearchSearchRepository.search(criteria())).rejects.toMatchObject({
            cause: expect.objectContaining({ message: "Search engine is not configured" }),
        });
    });
});
