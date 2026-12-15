import React from "react";
import { renderToString } from "react-dom/server";
import { act, renderHook } from "@testing-library/react";
import { useBreakpoint } from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";
import { useMediaQuery } from "@/app/(ui)/component-library/_core/hooks/use-media-query";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";

describe("useBreakpoint", () => {
    it.each([
        [390, "phone"],
        [639, "phone"],
        [640, "tablet"],
        [820, "tablet"],
        [1279, "tablet"],
        [1280, "desktop"],
        [1920, "desktop"],
    ] as const)("%i px → %s", (width, attendu) => {
        mockMatchMedia(width);
        const { result } = renderHook(() => useBreakpoint());
        expect(result.current).toBe(attendu);
    });

    it("suit le redimensionnement", () => {
        const fenetre = mockMatchMedia(390);
        const { result } = renderHook(() => useBreakpoint());
        expect(result.current).toBe("phone");

        act(() => fenetre.resize(820));
        expect(result.current).toBe("tablet");

        act(() => fenetre.resize(1440));
        expect(result.current).toBe("desktop");
    });

    it("rend null côté serveur, sans lire window.matchMedia", () => {
        const matchMedia = jest.fn();
        window.matchMedia = matchMedia as unknown as typeof window.matchMedia;
        const Palier = () => <span>{String(useBreakpoint())}</span>;

        expect(renderToString(<Palier />)).toBe("<span>null</span>");
        expect(matchMedia).not.toHaveBeenCalled();
    });
});

describe("useMediaQuery", () => {
    it("se désabonne au démontage", () => {
        const remove = jest.fn();
        window.matchMedia = jest.fn().mockReturnValue({
            matches: true,
            addEventListener: jest.fn(),
            removeEventListener: remove,
        }) as unknown as typeof window.matchMedia;

        const { result, unmount } = renderHook(() => useMediaQuery("(min-width: 40rem)"));
        expect(result.current).toBe(true);

        unmount();
        expect(remove).toHaveBeenCalled();
    });
});
