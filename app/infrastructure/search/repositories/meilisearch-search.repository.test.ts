/** @jest-environment node */
import type { SearchCriteria } from "@/app/domains/search/filters/search.filters";
import { meilisearchSearchRepository } from "@/app/infrastructure/search/repositories/meilisearch-search.repository";

const criteria = (changes: Partial<SearchCriteria> = {}): SearchCriteria => ({
    text: "eau",
    kinds: ["questions"],
    outcome: null,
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
    dossier: null,
    companion: null,
    vote: null,
    ...changes,
});

const document = {
    id: "Q1",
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
    _federation: { indexUid: "questions" },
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
        expect(url).toBe("http://engine/multi-search");
        expect(JSON.parse(String(init?.body))).toMatchObject({
            federation: { page: 2, hitsPerPage: 10 },
            queries: [{ indexUid: "questions", q: "pollution" }],
        });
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
            queries: [
                {
                    sort: [expected],
                    matchingStrategy: "all",
                    filter: ["date >= 100", "category = QG", "legislature = 17", "answered = false"],
                },
            ],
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
            federation: { facetsByIndex: { questions: ["actorUids"] } },
            queries: [
                { filter: ['groupCodes IN ["SOC","SOC-NUPES"]', 'actorUids IN ["PA1"]', 'ministry IN ["Justice"]'] },
            ],
        });
        expect(result.facets.authors).toEqual([
            { value: "PA2", count: 5 },
            { value: "PA1", count: 1 },
        ]);
    });

    it("applies the outcome as each content stores it", async () => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(new Response(JSON.stringify({ hits: [], totalHits: 0 })));

        await meilisearchSearchRepository.search(criteria({ kinds: ["amendments", "ballots"], outcome: "adopted" }));

        expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
            queries: [{ filter: ["results = adopted"] }, { filter: ['category = "adopté"'] }],
        });
    });

    it("limits to a dossier and reads its title", async () => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValueOnce(new Response(JSON.stringify({ hits: [], totalHits: 0 })))
            .mockResolvedValueOnce(new Response(JSON.stringify({ hits: [{ title: "Fin de vie" }] })));

        await meilisearchSearchRepository.search(criteria({ kinds: ["ballots"], dossier: "D1" }));
        await expect(meilisearchSearchRepository.getDossierTitle("D1")).resolves.toBe("Fin de vie");

        expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
            queries: [{ filter: ['dossierUid = "D1"'] }],
        });
        expect(fetchMock.mock.calls[1]?.[0]).toBe("http://engine/indexes/dossiers/search");
    });

    it("finds the ballots a deputy voted on, and says how", async () => {
        const ballot = { ...document, againstUids: ["PA1"], _federation: { indexUid: "ballots" } };
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(new Response(JSON.stringify({ hits: [ballot], totalHits: 1 })));

        const result = await meilisearchSearchRepository.search(criteria({ kinds: ["ballots"], actorUids: ["PA1"] }));

        expect(result.hits[0]?.position).toBe("against");
        expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
            queries: [{ filter: ['forUids IN ["PA1"] OR againstUids IN ["PA1"] OR abstentionUids IN ["PA1"]'] }],
        });
    });

    it.each([
        [null, 'forUids = "PA2" OR againstUids = "PA2" OR abstentionUids = "PA2"'],
        [
            "same",
            '(forUids = "PA1" AND forUids = "PA2") OR (againstUids = "PA1" AND againstUids = "PA2") OR (abstentionUids = "PA1" AND abstentionUids = "PA2")',
        ],
    ] as const)("compares the votes of two deputies (%s)", async (vote, clause) => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValue(new Response(JSON.stringify({ hits: [], totalHits: 0 })));

        await meilisearchSearchRepository.search(
            criteria({ kinds: ["ballots"], actorUids: ["PA1"], companion: "PA2", vote }),
        );

        const [query] = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).queries;
        expect(query.filter.at(-1)).toBe(clause);
    });

    it("finds where a second deputy spoke on the same item", async () => {
        const fetchMock = jest
            .spyOn(global, "fetch")
            .mockResolvedValueOnce(new Response(JSON.stringify({ hits: [], totalHits: 0 })))
            .mockResolvedValueOnce(new Response(JSON.stringify({ results: [] })));
        const asked = criteria({ kinds: ["speeches"], actorUids: ["PA1"] });

        await meilisearchSearchRepository.search({ ...asked, companion: "PA2" });
        await meilisearchSearchRepository.countPeople(asked, true);

        const [searched, counted] = fetchMock.mock.calls.map((call) => JSON.parse(String(call[1]?.body)).queries[0]);
        expect(searched.filter).toEqual(['actorUids IN ["PA1"]', 'discussionUids = "PA2"']);
        expect(counted.facets).toEqual(["discussionUids"]);
    });

    it("counts who signed or voted, across the fields", async () => {
        jest.spyOn(global, "fetch").mockResolvedValue(
            new Response(
                JSON.stringify({
                    results: [
                        { hits: [], facetDistribution: { forUids: { PA1: 2 }, againstUids: { PA1: 3, PA2: 1 } } },
                    ],
                }),
            ),
        );

        await expect(meilisearchSearchRepository.countPeople(criteria({ kinds: ["ballots"] }), false)).resolves.toEqual([
            { value: "PA1", count: 5 },
            { value: "PA2", count: 1 },
        ]);
    });

    it("reads the first results of each content and adds up their counts", async () => {
        const facetDistribution = { actorUids: { PA1: 2 } };
        jest.spyOn(global, "fetch").mockResolvedValue(
            new Response(
                JSON.stringify({
                    results: [
                        { indexUid: "questions", hits: [document], totalHits: 7, facetDistribution },
                        { indexUid: "speeches", hits: [], totalHits: 0, facetDistribution },
                    ],
                }),
            ),
        );

        const read = await meilisearchSearchRepository.overview(
            criteria({ kinds: ["questions", "speeches"], facets: ["authors"] }),
            4,
        );

        expect(read.sections.map(({ kind, total }) => [kind, total])).toEqual([
            ["questions", 7],
            ["speeches", 0],
        ]);
        expect(read.sections[0]?.hits[0]).toMatchObject({ kind: "questions" });
        expect(read.facets.authors).toEqual([{ value: "PA1", count: 4 }]);
    });

    it("does not call the engine when no content can answer", async () => {
        const fetchMock = jest.spyOn(global, "fetch");

        await expect(meilisearchSearchRepository.search(criteria({ kinds: [] }))).resolves.toMatchObject({ total: 0 });
        expect(fetchMock).not.toHaveBeenCalled();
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
