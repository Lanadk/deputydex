/**
 * @jest-environment node
 */
jest.mock("@/app/_shared/dev-perf/dev-perf.config", () => ({ DEV_PERF_ENABLED: false, DEV_PERF_MAX_RECORDS: 2000 }));

import { clearDevPerf } from "@/app/_shared/dev-perf/dev-perf.store";
import { DELETE, GET, POST } from "@/app/api/dev/perf/route";
import { DELETE as clearServerCache } from "@/app/api/dev/perf/cache/route";

const fetchMock = jest.fn();

describe("outil de perf désactivé (production)", () => {
    beforeEach(() => {
        clearDevPerf();
        global.fetch = fetchMock;
    });

    it("répond 404 sur toute l'API /api/dev/perf, même en local, et ne touche pas au cache", async () => {
        const local = (method = "GET", body?: string) =>
            new Request("http://localhost:3000/api/dev/perf", { method, body, headers: { host: "localhost:3000" } });

        expect((await GET(local())).status).toBe(404);
        expect((await POST(local("POST", "[]"))).status).toBe(404);
        expect((await DELETE(local("DELETE"))).status).toBe(404);
        expect((await clearServerCache(local("DELETE"))).status).toBe(404);
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
