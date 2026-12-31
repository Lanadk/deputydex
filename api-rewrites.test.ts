import fs from "node:fs";
import path from "node:path";
import { apiRewrites } from "./api-rewrites";
import { apiBaseUrl } from "./app/_shared/http/api-base-url";

let mockSearchVisible = false;
jest.mock("./app/(ui)/components/search/visibility", () => ({
    get SEARCH_VISIBLE() {
        return mockSearchVisible;
    },
}));

const destinations = () => apiRewrites().map((r) => r.destination);

describe("apiRewrites", () => {
    const original = process.env.DEPUTYDEX_API_URL;
    beforeEach(() => {
        process.env.DEPUTYDEX_API_URL = "http://api:4000/";
        mockSearchVisible = false;
    });
    afterAll(() => {
        if (original === undefined) delete process.env.DEPUTYDEX_API_URL;
        else process.env.DEPUTYDEX_API_URL = original;
    });

    it("garde le chemin et retire la barre finale de l'adresse", () => {
        expect(destinations()).toContain("http://api:4000/api/deputes/:path*");
    });

    it("sans adresse, vise l'API d'un poste de développement", () => {
        delete process.env.DEPUTYDEX_API_URL;
        expect(apiBaseUrl()).toBe("http://127.0.0.1:4000");
    });

    it("relaie chaque domaine que les gateways appellent", () => {
        mockSearchVisible = true;
        const folder = path.join(__dirname, "app/(ui)/gateways");
        const files = (fs.readdirSync(folder, { recursive: true }) as string[]).filter((file) => file.endsWith(".gateway.ts"));
        const called = files.flatMap((file) => [...fs.readFileSync(path.join(folder, file), "utf8").matchAll(/["'`]\/api\/([a-z-]+)/g)].map((match) => match[1]));
        const relayed = apiRewrites().map((rewrite) => rewrite.source.split("/")[2]);

        expect(called).toContain("dossiers");
        expect([...new Set(called)].filter((domaine) => !relayed.includes(domaine))).toEqual([]);
    });

    it("recherche masquée : son API n'est pas relayée, les autres le restent", () => {
        expect(destinations().join()).not.toContain("/api/search");
        expect(destinations()).toContain("http://api:4000/api/scrutins/:path*");
    });

    it("laisse au site le cache et les outils de développement", () => {
        expect(destinations().join()).not.toMatch(/\/api\/(cache|dev|revalidate)/);
    });
});
