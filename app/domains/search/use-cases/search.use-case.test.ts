import { isErr, isOk } from "@/app/_shared/result-pattern/result";
import { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import { parseSearchFilters } from "@/app/domains/search/filters/search.filters";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";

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

const repositoryWith = (search: ISearchRepository["search"]): ISearchRepository => ({ search });

describe("searchUseCase", () => {
    it("maps the hits and computes the pagination", async () => {
        const repository = repositoryWith(async () => ({ hits: [hit], total: 21 }));

        const result = await searchUseCase(repository, { query: "pollution", page: 2 });

        expect(isOk(result) && result.data).toMatchObject({ total: 21, page: 2, pageSize: 10, pageCount: 3 });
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

        const result = await searchUseCase(repositoryWith(search), { query: "", page: 1 });

        expect(isOk(result) && result.data).toMatchObject({ items: [], total: 0, pageCount: 1 });
        expect(search).not.toHaveBeenCalled();
    });

    it("turns an engine failure into DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const repository = repositoryWith(async () => {
            throw new Error("down");
        });

        const result = await searchUseCase(repository, { query: "eau", page: 1 });

        expect(isErr(result) && result.error).toBe("DB_ERROR");
    });
});

describe("parseSearchFilters", () => {
    it("trims and bounds the query", () => {
        expect(parseSearchFilters({ q: "  eau  ", page: "3" })).toEqual({ query: "eau", page: 3 });
        expect(parseSearchFilters({ q: "a".repeat(500), page: null }).query).toHaveLength(200);
    });

    it.each([null, "0", "-1", "1.5", "abc"])("falls back to page 1 for %s", (page) => {
        expect(parseSearchFilters({ q: null, page })).toEqual({ query: "", page: 1 });
    });

    it("bounds the page", () => {
        expect(parseSearchFilters({ q: "eau", page: "999999" }).page).toBe(1000);
    });
});
