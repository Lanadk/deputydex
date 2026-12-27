import { isErr, isOk } from "@/app/_shared/result-pattern/result";
import { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import {
  parseSearchFilters,
  SearchFilters,
} from "@/app/domains/search/filters/search.filters";
import { ISearchLexiconRepository } from "@/app/domains/search/repositories/ISearchLexiconRepository";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import {
  periodStart,
  searchUseCase,
} from "@/app/domains/search/use-cases/search.use-case";

const hit: SearchHitEntity = {
  id: "Q1",
  type: "question",
  title: "\u0002Pollution\u0003 des rivières",
  excerpt: "…les nitrates",
  category: "QE",
  author: "Ada Martin",
  groupCodes: ["ABC"],
  legislature: 17,
  date: 1704153600,
  answered: false,
  url: "/debats/question/Q1",
};

const filtersFor = (query: string, page = 1): SearchFilters => ({
  ...parseSearchFilters({ q: query }),
  page,
});

const repositoryWith = (
  search: ISearchRepository["search"],
): ISearchRepository => ({ search });

const lexicon = {
  groups: [
    {
      id: "EPR",
      label: "Ensemble",
      codes: ["EPR"],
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
    },
  ],
};
const lexiconRepository: ISearchLexiconRepository = {
  getLexicon: async () => lexicon,
};
const found = { hits: [hit], total: 21, authorCounts: [] };

describe("searchUseCase", () => {
  it("maps the hits and computes the pagination", async () => {
    const repository = repositoryWith(async () => found);

    const result = await searchUseCase(
      repository,
      lexiconRepository,
      filtersFor("pollution", 2),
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
      filtersFor("eau"),
    );

    expect(isErr(result) && result.error).toBe("DB_ERROR");
  });
});

describe("searchUseCase, understanding the query", () => {
  const run = async (
    changes: Partial<SearchFilters>,
    authorCounts: { uid: string; count: number }[] = [],
  ) => {
    const search = jest.fn().mockResolvedValue({ ...found, authorCounts });
    const result = await searchUseCase(
      repositoryWith(search),
      lexiconRepository,
      { ...filtersFor(""), ...changes },
    );
    return {
      criteria: search.mock.calls[0]?.[0],
      data: isOk(result) ? result.data : undefined,
    };
  };

  it("filters on the group named in the sentence and ranks the deputies", async () => {
    const { criteria, data } = await run(
      { query: "Quels députés EPR sur l'eau" },
      [
        { uid: "PA1", count: 4 },
        { uid: "PA999", count: 2 },
      ],
    );

    expect(criteria).toMatchObject({
      text: "eau",
      groupCodes: ["EPR"],
      actorUid: null,
      countAuthors: true,
    });
    expect(data?.interpretation).toMatchObject({
      groups: [{ id: "EPR", label: "Ensemble" }],
      text: "eau",
    });
    expect(data?.topDeputies).toEqual([
      { uid: "PA1", count: 4, name: "Ada Martin", group: "EPR" },
    ]);
  });

  it("searches the words as typed when asked to", async () => {
    const { criteria, data } = await run({
      query: "Quels députés EPR",
      literal: true,
    });

    expect(criteria).toMatchObject({
      text: "Quels députés EPR",
      groupCodes: [],
      countAuthors: false,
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
      actorUid: "PA1",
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
    expect(data?.interpretation?.labels).toEqual([
      "questions écrites",
      "sans réponse",
      "en 2025",
    ]);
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

describe("periodStart", () => {
  const now = new Date("2024-01-31T15:00:00Z");

  it("counts back whole days from midnight UTC", () => {
    expect(periodStart("month", now)).toBe(
      Date.parse("2024-01-01T00:00:00Z") / 1000,
    );
    expect(periodStart("year", now)).toBe(
      Date.parse("2023-01-31T00:00:00Z") / 1000,
    );
    expect(periodStart("two-years", now)).toBe(
      Date.parse("2022-01-31T00:00:00Z") / 1000,
    );
    expect(periodStart("all", now)).toBeNull();
  });
});

describe("parseSearchFilters", () => {
  const defaults = {
    sort: "relevance",
    period: "all",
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
    expect(
      parseSearchFilters({ q: "a".repeat(500), page: null }).query,
    ).toHaveLength(200);
  });

  it.each([null, "0", "-1", "1.5", "abc"])(
    "falls back to page 1 for %s",
    (page) => {
      expect(parseSearchFilters({ q: null, page })).toEqual(filtersFor(""));
    },
  );

  it("bounds the page", () => {
    expect(parseSearchFilters({ q: "eau", page: "999999" }).page).toBe(1000);
  });
});
