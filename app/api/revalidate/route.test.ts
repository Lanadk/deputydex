/**
 * @jest-environment node
 */
import { POST } from "@/app/api/revalidate/route";
import { finishCacheWarm, tryStartCacheWarm } from "@/app/_shared/cache/cache-warm.gate";

const fetchMock = jest.fn();

const SECRET = "s3cr3t";
const post = (headers: Record<string, string>) =>
    POST(new Request("http://localhost/api/revalidate", { method: "POST", headers }));

describe("POST /api/revalidate", () => {
    const original = process.env.REVALIDATE_SECRET;

    beforeEach(() => {
        process.env.REVALIDATE_SECRET = SECRET;
        fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
        global.fetch = fetchMock;
        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(console, "info").mockImplementation(() => {});
    });

    afterAll(() => {
        process.env.REVALIDATE_SECRET = original;
    });

    it("vide tout le cache des données parlementaires pour l'appel autorisé", async () => {
        const res = await post({ authorization: `Bearer ${SECRET}` });

        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({ revalidated: true });
        expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/api\/revalidate$/), expect.objectContaining({ method: "POST" }));
    });

    it.each([
        ["répond une erreur", () => fetchMock.mockResolvedValue(new Response(null, { status: 500 }))],
        ["est injoignable", () => fetchMock.mockRejectedValue(new Error("refusé"))],
    ])("502 quand l'API %s : l'import sait que le cache n'est pas vidé", async (_cas, preparer) => {
        preparer();
        expect((await post({ authorization: `Bearer ${SECRET}` })).status).toBe(502);
    });

    it("autorise un nouveau préchauffage du cache le jour même", async () => {
        const now = new Date();
        tryStartCacheWarm(now);
        finishCacheWarm();

        await post({ authorization: `Bearer ${SECRET}` });

        expect(tryStartCacheWarm(now)).toBe("start");
    });

    it("401 pour un appel non autorisé, sans rien vider", async () => {
        const res = await post({ authorization: "Bearer mauvais" });

        expect(res.status).toBe(401);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("404 pour un appel refusé, sans rien vider", async () => {
        const res = await post({ authorization: `Bearer ${SECRET}`, "x-real-ip": "203.0.113.7" });

        expect(res.status).toBe(404);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("404 sans configuration", async () => {
        delete process.env.REVALIDATE_SECRET;

        const res = await post({ authorization: "Bearer " });

        expect(res.status).toBe(404);
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
