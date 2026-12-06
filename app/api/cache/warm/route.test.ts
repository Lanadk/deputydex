/**
 * @jest-environment node
 */
jest.mock("next/server", () => ({ ...jest.requireActual("next/server"), after: jest.fn() }));
jest.mock("@/app/(ui)/_shared/cache-warm/cache-warm-pages", () => ({ warmPagesCache: jest.fn() }));

import { after } from "next/server";
import { POST } from "@/app/api/cache/warm/route";
import { warmPagesCache } from "@/app/(ui)/_shared/cache-warm/cache-warm-pages";
import { allowCacheWarmAgain } from "@/app/_shared/cache/cache-warm.gate";

const SECRET = "s3cr3t";
const post = (headers: Record<string, string>) =>
    POST(new Request("http://localhost/api/cache/warm", { method: "POST", headers }));
const authorized = { authorization: `Bearer ${SECRET}` };

/** Exécute le travail confié à `after` par le dernier appel. */
async function runAfter() {
    const callback = jest.mocked(after).mock.calls.at(-1)?.[0];
    if (typeof callback === "function") await callback();
}

describe("POST /api/cache/warm", () => {
    const original = process.env.REVALIDATE_SECRET;

    beforeEach(() => {
        process.env.REVALIDATE_SECRET = SECRET;
        delete (globalThis as { __cacheWarmState?: unknown }).__cacheWarmState;
        jest.mocked(after).mockClear();
        jest.mocked(warmPagesCache).mockReset().mockResolvedValue({ total: 3, failures: [], durationMs: 1200 });
        jest.spyOn(console, "info").mockImplementation(() => {});
        jest.spyOn(console, "warn").mockImplementation(() => {});
        jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterAll(() => {
        process.env.REVALIDATE_SECRET = original;
    });

    it("lance le préchauffage après la réponse pour l'appel autorisé", async () => {
        const res = await post(authorized);

        expect(res.status).toBe(202);
        expect(await res.json()).toEqual({ started: true });
        expect(warmPagesCache).not.toHaveBeenCalled();

        await runAfter();
        expect(warmPagesCache).toHaveBeenCalledTimes(1);
    });

    it("refuse un second préchauffage pendant le premier, puis le même jour", async () => {
        await post(authorized);
        expect(await (await post(authorized)).json()).toEqual({ started: false, reason: "running" });

        await runAfter();
        expect(await (await post(authorized)).json()).toEqual({ started: false, reason: "done-today" });
        expect(after).toHaveBeenCalledTimes(1);
    });

    it("après un vidage du cache, un nouveau préchauffage est permis", async () => {
        await post(authorized);
        await runAfter();
        allowCacheWarmAgain();

        expect((await post(authorized)).status).toBe(202);
    });

    it("un préchauffage interrompu ne compte pas pour la journée : le suivant peut réessayer", async () => {
        jest.mocked(warmPagesCache).mockRejectedValueOnce(new Error("base injoignable"));
        await post(authorized);
        await runAfter();

        expect((await post(authorized)).status).toBe(202);
    });

    it("un préchauffage allé au bout avec des appels en échec compte pour la journée", async () => {
        jest.mocked(warmPagesCache).mockResolvedValueOnce({ total: 3, failures: [{ label: "/", error: "500" }], durationMs: 10 });
        await post(authorized);
        await runAfter();

        expect(await (await post(authorized)).json()).toEqual({ started: false, reason: "done-today" });
    });

    it("401 pour un appel non autorisé, sans rien lancer", async () => {
        const res = await post({ authorization: "Bearer mauvais" });

        expect(res.status).toBe(401);
        expect(after).not.toHaveBeenCalled();
    });

    it("404 pour un appel refusé, sans rien lancer", async () => {
        const res = await post({ ...authorized, "x-real-ip": "203.0.113.7" });

        expect(res.status).toBe(404);
        expect(after).not.toHaveBeenCalled();
    });

    it("404 sans configuration", async () => {
        delete process.env.REVALIDATE_SECRET;

        expect((await post(authorized)).status).toBe(404);
        expect(after).not.toHaveBeenCalled();
    });
});
