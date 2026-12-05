/**
 * @jest-environment node
 */

jest.mock("@/app/_shared/cache/cached-response", () => ({
    ...jest.requireActual("@/app/_shared/cache/cached-response"),
    cachedResult: jest.fn((fn: () => Promise<unknown>) => fn()),
}));

import { createReadRoute, invalidParam } from "@/app/_shared/result-pattern/create-read-route";
import { err, ok } from "@/app/_shared/result-pattern/result";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";

type Params = { code: string; legislature: string };

function call(route: ReturnType<typeof createReadRoute<Params, any, any, any>>, params: Params, url = "http://localhost/api/x") {
    return route(new Request(url), { params: Promise.resolve(params) });
}

describe("createReadRoute", () => {
    afterEach(() => jest.clearAllMocks());

    it("passes the parsed params to run and answers 200 with its data", async () => {
        const run = jest.fn().mockResolvedValue(ok({ value: 1 }));
        const route = createReadRoute({
            parseParams: (params: Params) => parseLegislatureParams(params),
            run,
            cacheKey: ({ code, legislature }) => ["x", code, legislature],
        });

        const res = await call(route, { code: "REN", legislature: "17" });

        expect(run).toHaveBeenCalledWith({ code: "REN", legislature: 17 });
        expect(cachedResult).toHaveBeenCalledWith(expect.any(Function), ["x", "REN", "17"]);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ value: 1 });
    });

    it("answers 400 with the default message without running the use-case when a param is invalid", async () => {
        const run = jest.fn();
        const route = createReadRoute({ parseParams: (params: Params) => parseLegislatureParams(params), run, cacheKey: () => ["x"] });

        const res = await call(route, { code: "REN", legislature: "abc" });

        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ error: "INVALID_INPUT", message: "Paramètre invalide" });
        expect(run).not.toHaveBeenCalled();
        expect(cachedResult).not.toHaveBeenCalled();
    });

    it("answers 400 with the message of invalidParam", async () => {
        const route = createReadRoute({
            parseParams: () => invalidParam("Paramètre date absent ou invalide"),
            run: jest.fn(),
            cacheKey: () => ["x"],
        });

        const res = await call(route, { code: "REN", legislature: "17" });

        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ error: "INVALID_INPUT", message: "Paramètre date absent ou invalide" });
    });

    it("gives the request to parseParams, for the query string", async () => {
        const run = jest.fn().mockResolvedValue(ok([]));
        const route = createReadRoute({
            parseParams: (_params: Params, req: Request) => ok(new URL(req.url).searchParams.get("date")),
            run,
            cacheKey: (date) => ["x", date ?? ""],
        });

        await call(route, { code: "REN", legislature: "17" }, "http://localhost/api/x?date=2024-07-08");

        expect(run).toHaveBeenCalledWith("2024-07-08");
    });

    it.each([
        ["NOT_FOUND", 404, "Groupe introuvable"],
        ["DB_ERROR", 500, "Erreur serveur"],
    ] as const)("answers %s with status %i and its message", async (error, status, message) => {
        const route = createReadRoute({
            parseParams: (params: Params) => ok(params),
            run: jest.fn().mockResolvedValue(err(error)),
            cacheKey: () => ["x"],
            messages: { NOT_FOUND: "Groupe introuvable" },
        });

        const res = await call(route, { code: "REN", legislature: "17" });

        expect(res.status).toBe(status);
        expect(await res.json()).toEqual({ error, message });
    });
});
