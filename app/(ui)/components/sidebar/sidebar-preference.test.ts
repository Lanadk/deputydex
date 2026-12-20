import { parseSidebarOpen, readSidebarOpen, SIDEBAR_STORAGE_KEY, writeSidebarOpen } from "@/app/(ui)/components/sidebar/sidebar-preference";

describe("parseSidebarOpen", () => {
    it.each([
        ["true", true],
        ["false", false],
        [null, null],
        ["", null],
        ["1", null],
        ["oui", null],
    ])("%p donne %p", (raw, attendu) => {
        expect(parseSidebarOpen(raw)).toBe(attendu);
    });
});

describe("lecture et écriture", () => {
    beforeEach(() => window.localStorage.clear());

    it("relit ce qui a été enregistré", () => {
        writeSidebarOpen(false);
        expect(window.localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("false");
        expect(readSidebarOpen()).toBe(false);

        writeSidebarOpen(true);
        expect(readSidebarOpen()).toBe(true);
    });

    it("rend null quand rien n'est enregistré", () => {
        expect(readSidebarOpen()).toBeNull();
    });

    it("ne plante pas quand le stockage est inaccessible", () => {
        const spy = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
        const set = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });

        expect(readSidebarOpen()).toBeNull();
        expect(() => writeSidebarOpen(true)).not.toThrow();

        spy.mockRestore();
        set.mockRestore();
    });
});
