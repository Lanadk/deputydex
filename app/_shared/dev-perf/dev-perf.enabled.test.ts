/**
 * @jest-environment node
 */
jest.mock("@/app/_shared/dev-perf/dev-perf.config", () => ({ DEV_PERF_ENABLED: true, DEV_PERF_MAX_RECORDS: 2000 }));

import { clearDevPerf } from "@/app/_shared/dev-perf/dev-perf.store";
import { DELETE, GET, POST } from "@/app/api/dev/perf/route";
import { DELETE as clearServerCache } from "@/app/api/dev/perf/cache/route";

/** Requête faite depuis la machine elle-même (seules acceptées par l'API de perf). */
const localRequest = (path: string, init: RequestInit = {}) =>
    new Request(`http://localhost:3000${path}`, { ...init, headers: { host: "localhost:3000" } });

const fetchMock = jest.fn();

describe("outil de perf activé (NEXT_PUBLIC_DEV_PERF=true)", () => {
    beforeEach(() => {
        clearDevPerf();
        fetchMock.mockReset().mockImplementation(async () => Response.json({ apiCalls: [] }));
        global.fetch = fetchMock;
    });

    it("ajoute les appels mesurés par deputydex-api", async () => {
        const appel = { id: 1, endpoint: "groupe-cohesion/RN/17", family: "groupe-cohesion" };
        fetchMock.mockImplementation(async () => Response.json({ apiCalls: [appel] }));

        expect(await (await GET(localRequest("/api/dev/perf"))).json()).toEqual({ apiCalls: [appel], client: [] });
    });

    it("sans mesure côté API (éteinte ou injoignable), garde celles du navigateur", async () => {
        fetchMock.mockRejectedValueOnce(new Error("refusé"));
        expect(await (await GET(localRequest("/api/dev/perf"))).json()).toEqual({ apiCalls: [], client: [] });

        fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
        expect(await (await GET(localRequest("/api/dev/perf"))).json()).toEqual({ apiCalls: [], client: [] });
    });

    it("vide aussi les mesures de l'API", async () => {
        expect((await DELETE(localRequest("/api/dev/perf", { method: "DELETE" }))).status).toBe(204);
        expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/api\/dev\/perf$/), { method: "DELETE" });
    });

    it("vide le cache de l'API, pour mesurer une page à froid", async () => {
        const response = await clearServerCache(localRequest("/api/dev/perf/cache", { method: "DELETE" }));

        expect(response.status).toBe(204);
        expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/api\/revalidate$/), expect.objectContaining({ method: "POST" }));
    });

    it("expose les mesures et accepte celles du navigateur (dont les Web Vitals) via /api/dev/perf", async () => {
        const section = { kind: "section", at: 1_000, visitId: "v1", path: "/groupes/RN", sectionId: "kpi", startMs: 5, durationMs: 40, ok: true };
        const vital = { kind: "vital", at: 1_200, visitId: "v1", path: "/groupes/RN", name: "LCP", value: 820 };
        const render = { kind: "render", at: 1_300, visitId: "v1", path: "/groupes/RN", blockType: "chart:bar", blockId: "c1", phase: "mount", durationMs: 12 };
        const post = await POST(localRequest("/api/dev/perf", {
            method: "POST",
            body: JSON.stringify([section, vital, render, { kind: "inconnu" }, { ...vital, name: "XYZ" }, { ...render, phase: "xyz" }]),
        }));

        expect(post.status).toBe(204);
        const snapshot = await (await GET(localRequest("/api/dev/perf"))).json();
        expect(snapshot.client).toEqual([section, vital, render]);
    });

    it("répond 404 à une requête qui ne vient pas de la machine, même outil activé", async () => {
        const fromOutside = (method = "GET") => new Request("https://deputedex.fr/api/dev/perf", {
            method,
            headers: { host: "localhost", "x-forwarded-for": "203.0.113.7" },
        });

        expect((await GET(fromOutside())).status).toBe(404);
        expect((await DELETE(fromOutside("DELETE"))).status).toBe(404);
        expect((await clearServerCache(fromOutside("DELETE"))).status).toBe(404);
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
