import { act, render } from "@testing-library/react";
import { Users } from "lucide-react";
import { AnchorSpacer } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-spacer";

const SECTIONS = [{ id: "fin", label: "Fin", icon: Users }];

describe("AnchorSpacer", () => {
    it("ajoute la place qui manque pour amener la dernière entrée en haut de l'écran", () => {
        window.innerHeight = 800;
        const cible = document.body.appendChild(document.createElement("div"));
        cible.id = "fin";
        cible.style.scrollMarginTop = "64px";
        jest.spyOn(cible, "getBoundingClientRect").mockReturnValue({ top: 900 } as DOMRect);
        jest.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(1100);
        const observer = jest.fn();
        window.ResizeObserver = jest.fn(() => ({ observe: observer, disconnect: jest.fn(), unobserve: jest.fn() }));

        const { container, unmount } = render(<AnchorSpacer sections={SECTIONS} />);
        act(() => {
            window.dispatchEvent(new Event("resize"));
        });

        // Sous la cible : 200 px ; il en faut 800 - 64.
        expect(container.firstChild).toHaveStyle({ height: "536px" });
        expect(observer).toHaveBeenCalledWith(document.body);
        unmount();
        cible.remove();
    });

    it("reste vide tant que la cible n'est pas là", () => {
        const { container } = render(<AnchorSpacer sections={SECTIONS} />);

        expect(container.firstChild).toHaveStyle({ height: "0px" });
    });
});
