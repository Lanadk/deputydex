import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";

function mockFetch(response: { ok: boolean; status: number; json?: () => Promise<unknown> }) {
    global.fetch = jest.fn().mockResolvedValue({
        ok: response.ok,
        status: response.status,
        json: response.json ?? (async () => ({})),
    }) as unknown as typeof fetch;
}

describe("getJson", () => {
    afterEach(() => jest.resetAllMocks());

    it("GETs the URL and resolves with the parsed JSON", async () => {
        mockFetch({ ok: true, status: 200, json: async () => ({ a: 1 }) });

        await expect(getJson("/api/x/17", { errorMessage: "Failed to get x" })).resolves.toEqual({ a: 1 });
        expect(fetch).toHaveBeenCalledWith("/api/x/17");
    });

    it("throws with the message, the URL and the status on a non-ok response", async () => {
        mockFetch({ ok: false, status: 404 });

        await expect(getJson("/api/x/17", { errorMessage: "Failed to get x" }))
            .rejects.toThrow("Failed to get x (GET /api/x/17 → 404)");
    });

    it("does not read the body of a non-ok response", async () => {
        const json = jest.fn();
        mockFetch({ ok: false, status: 500, json });

        await expect(getJson("/api/x", { errorMessage: "Failed" })).rejects.toThrow();
        expect(json).not.toHaveBeenCalled();
    });

    it("returns what the schema returns", async () => {
        mockFetch({ ok: true, status: 200, json: async () => ({ n: "3" }) });
        const schema = { parse: (data: unknown) => ({ n: Number((data as { n: string }).n) }) };

        await expect(getJson("/api/x", { errorMessage: "Failed", schema })).resolves.toEqual({ n: 3 });
    });

    it("rejects with the schema error when the body is invalid", async () => {
        mockFetch({ ok: true, status: 200, json: async () => ({}) });
        const schema = { parse: () => { throw new Error("invalid body"); } };

        await expect(getJson("/api/x", { errorMessage: "Failed", schema })).rejects.toThrow("invalid body");
    });

    it("passes the abort signal to fetch", async () => {
        mockFetch({ ok: true, status: 200 });
        const { signal } = new AbortController();

        await getJson("/api/x", { errorMessage: "Failed", signal });

        expect(fetch).toHaveBeenCalledWith("/api/x", { signal });
    });
});

describe("getJsonOrNull", () => {
    afterEach(() => jest.resetAllMocks());

    it("resolves with the parsed JSON", async () => {
        mockFetch({ ok: true, status: 200, json: async () => ({ a: 1 }) });

        await expect(getJsonOrNull("/api/x", { errorMessage: "Failed" })).resolves.toEqual({ a: 1 });
    });

    it("resolves with null on a 404", async () => {
        mockFetch({ ok: false, status: 404 });

        await expect(getJsonOrNull("/api/x", { errorMessage: "Failed" })).resolves.toBeNull();
    });

    it("throws on any other non-ok response", async () => {
        mockFetch({ ok: false, status: 500 });

        await expect(getJsonOrNull("/api/x", { errorMessage: "Failed" })).rejects.toThrow("Failed (GET /api/x → 500)");
    });
});
