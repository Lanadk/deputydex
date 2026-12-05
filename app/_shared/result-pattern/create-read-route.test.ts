/**
 * @jest-environment node
 */

jest.mock("@/app/_shared/cache/cached-response", () => ({
    ...jest.requireActual("@/app/_shared/cache/cached-response"),
    cachedResult: jest.fn((fn: () => Promise<unknown>) => fn()),
}));

import {
    createReadRoute,
    createStaticReadRoute,
    invalidParam,
    parseDateQueryParam,
} from "@/app/_shared/result-pattern/create-read-route";
import { err, ok } from "@/app/_shared/result-pattern/result";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";

type Params = { code: string; legislature: string };
const PARAMS: Params = { code: "REN", legislature: "17" };

function call(route: (req: Request, ctx: { params: Promise<Params> }) => Promise<Response>, params: Params = PARAMS, url = "http://localhost/api/x") {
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

        const res = await call(route);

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

        const res = await call(route);

        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ error: "INVALID_INPUT", message: "Paramètre date absent ou invalide" });
    });

    it("gives the request to parseParams, for the query string", async () => {
        const run = jest.fn().mockResolvedValue(ok([]));
        const route = createReadRoute({
            parseParams: (_params: Params, req: Request) => ok(new URL(req.url).searchParams.get("q")),
            run,
            cacheKey: (q) => ["x", q ?? ""],
        });

        await call(route, PARAMS, "http://localhost/api/x?q=budget");

        expect(run).toHaveBeenCalledWith("budget");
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

        const res = await call(route);

        expect(res.status).toBe(status);
        expect(await res.json()).toEqual({ error, message });
    });

    it("builds the messages from the arguments when given a function", async () => {
        const route = createReadRoute({
            parseParams: (params: Params) => parseLegislatureParams(params),
            run: jest.fn().mockResolvedValue(err("NOT_FOUND")),
            cacheKey: () => ["x"],
            messages: ({ legislature }) => ({ NOT_FOUND: `Législature inconnue : ${legislature}` }),
        });

        const res = await call(route);

        expect(await res.json()).toEqual({ error: "NOT_FOUND", message: "Législature inconnue : 17" });
    });
});

describe("createStaticReadRoute", () => {
    afterEach(() => jest.clearAllMocks());

    it("runs the use-case without arguments", async () => {
        const run = jest.fn().mockResolvedValue(ok([16, 17]));
        const GET = createStaticReadRoute({ run, cacheKey: () => ["all"] });

        const res = await GET();

        expect(cachedResult).toHaveBeenCalledWith(expect.any(Function), ["all"]);
        expect(await res.json()).toEqual([16, 17]);
    });

    it("computes the arguments on each request", async () => {
        const run = jest.fn().mockResolvedValue(err("NOT_FOUND"));
        let n = 0;
        const GET = createStaticReadRoute({
            args: () => ++n,
            run,
            cacheKey: (i) => ["x", i],
            messages: { NOT_FOUND: "Rien" },
        });

        await GET();
        const res = await GET();

        expect(run).toHaveBeenLastCalledWith(2);
        expect(cachedResult).toHaveBeenLastCalledWith(expect.any(Function), ["x", "2"]);
        expect(res.status).toBe(404);
        expect(await res.json()).toEqual({ error: "NOT_FOUND", message: "Rien" });
    });
});

describe("parseDateQueryParam", () => {
    it("reads the date query param", () => {
        expect(parseDateQueryParam(new Request("http://localhost/x?date=2024-07-08")))
            .toEqual({ success: true, data: { date: new Date("2024-07-08"), dateParam: "2024-07-08" } });
    });

    it.each(["http://localhost/x", "http://localhost/x?date=", "http://localhost/x?date=pas-une-date"])(
        "refuses %s with its own message",
        (url) => {
            expect(parseDateQueryParam(new Request(url)))
                .toEqual({ success: false, error: { message: "Paramètre date absent ou invalide" } });
        }
    );
});
