import { renderHook } from "@testing-library/react";
import { useEffacerAuChangement } from "@/app/(ui)/_shared/hook/use-url-filtres";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

describe("useEffacerAuChangement", () => {
    afterEach(() => window.history.replaceState(null, "", "/"));

    function changeLegislature(search: string) {
        window.history.replaceState(null, "", `/amendements${search}`);
        const { rerender } = renderHook(({ value }) => useEffacerAuChangement(value, ["dossier"]), { initialProps: { value: 17 } });
        rerender({ value: 16 });
        return window.location.search;
    }

    it("retire les filtres quand on change de législature", () => {
        expect(changeLegislature("?dossier=D1&issue=adopte")).toBe("?issue=adopte");
    });

    it("garde ceux d'un lien qui porte sa législature", () => {
        expect(changeLegislature("?dossier=D1&legislature=16")).toBe("?dossier=D1&legislature=16");
    });
});
