import { existsSync, readdirSync } from "fs";
import { apiRewrites } from "./api-rewrites";

const destinations = () => apiRewrites("http://api:4000/").map((r) => r.destination);

describe("apiRewrites", () => {
    it("ne réécrit rien sans adresse : le site garde ses routes", () => {
        expect(apiRewrites(undefined)).toEqual([]);
        expect(apiRewrites("")).toEqual([]);
    });

    it("garde le chemin et retire la barre finale de l'adresse", () => {
        expect(destinations()).toContain("http://api:4000/api/acteurs/:id");
        expect(destinations()).toContain("http://api:4000/api/deputes/:path*");
    });

    it("laisse au site l'export, le cache et les outils de développement", () => {
        const motif = apiRewrites("http://api:4000").find((r) => r.source.startsWith("/api/acteurs/"))!.source.match(/\((.*)\)/)![1]!;
        expect(new RegExp(`^${motif}`).test("export")).toBe(false);
        expect(new RegExp(`^${motif}`).test("PA1")).toBe(true);
        expect(destinations().join()).not.toMatch(/\/api\/(cache|dev|revalidate)/);
    });

    it("ne nomme que des domaines qui existent", () => {
        expect(existsSync("app/api")).toBe(true);
        const dossiers = readdirSync("app/api");
        for (const d of destinations()) expect(dossiers).toContain(d.split("/")[4]);
    });
});
