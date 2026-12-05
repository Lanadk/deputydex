import { act, renderHook } from "@testing-library/react";
import { useNearViewport } from "@/app/(ui)/_shared/hook/use-near-viewport";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

describe("useNearViewport", () => {
    let callback: Callback | null;
    const disconnect = jest.fn();

    beforeEach(() => {
        callback = null;
        disconnect.mockClear();
        globalThis.IntersectionObserver = jest.fn((cb: Callback) => {
            callback = cb;
            return { observe: jest.fn(), disconnect };
        }) as unknown as typeof IntersectionObserver;
    });
    afterEach(() => {
        Reflect.deleteProperty(globalThis, "IntersectionObserver");
    });

    const renderAttached = (enabled?: boolean) =>
        renderHook(() => {
            const result = useNearViewport<HTMLDivElement>(enabled);
            if (!result.ref.current) (result.ref as { current: HTMLDivElement }).current = document.createElement("div");
            return result;
        });

    it("reste faux tant que l'élément n'approche pas de l'écran, puis vrai", () => {
        const { result } = renderAttached();
        expect(result.current.near).toBe(false);

        act(() => callback?.([{ isIntersecting: false }]));
        expect(result.current.near).toBe(false);

        act(() => callback?.([{ isIntersecting: true }]));
        expect(result.current.near).toBe(true);
        expect(disconnect).toHaveBeenCalled();
    });

    it("vrai d'emblée quand il est désactivé, sans observer", () => {
        const { result } = renderAttached(false);
        expect(result.current.near).toBe(true);
        expect(globalThis.IntersectionObserver).not.toHaveBeenCalled();
    });

    it("vrai d'emblée sans IntersectionObserver", () => {
        Reflect.deleteProperty(globalThis, "IntersectionObserver");
        const { result } = renderAttached();
        expect(result.current.near).toBe(true);
    });
});
