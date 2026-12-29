import { apiRewrites } from "./api-rewrites";
import { apiBaseUrl } from "./app/_shared/http/api-base-url";

const destinations = () => apiRewrites().map((r) => r.destination);

describe("apiRewrites", () => {
    const original = process.env.DEPUTYDEX_API_URL;
    beforeEach(() => {
        process.env.DEPUTYDEX_API_URL = "http://api:4000/";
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

    it("laisse au site le cache et les outils de développement", () => {
        expect(destinations().join()).not.toMatch(/\/api\/(cache|dev|revalidate)/);
    });
});
