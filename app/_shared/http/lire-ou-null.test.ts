import { lireOuNull } from "@/app/_shared/http/lire-ou-null";

describe("lireOuNull", () => {
    it("rend la donnée lue", async () => {
        expect(await lireOuNull(async () => 42)).toBe(42);
    });

    it("rend null et journalise quand la lecture échoue", async () => {
        const log = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(await lireOuNull(() => Promise.reject(new Error("panne")))).toBeNull();
        expect(log).toHaveBeenCalled();
        log.mockRestore();
    });
});
