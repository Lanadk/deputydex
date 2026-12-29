import { apiRewrites } from "./api-rewrites";

describe("apiRewrites", () => {
    it("ne réécrit rien sans adresse : le site garde ses routes", () => {
        expect(apiRewrites(undefined)).toEqual([]);
        expect(apiRewrites("")).toEqual([]);
    });

    it("garde le chemin et retire la barre finale de l'adresse", () => {
        expect(apiRewrites("http://api:4000/").map((r) => r.destination)).toEqual([
            "http://api:4000/api/acteurs",
            "http://api:4000/api/acteurs/:id",
        ]);
    });
});
