import { act, fireEvent, render, screen } from "@testing-library/react";
import { Users, Vote } from "lucide-react";
import { AnchorMenuLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-menu-lib";
import { AnchorSectionProvider } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";

const SECTIONS = [
    { id: "s-un", label: "Section un", icon: Users },
    { id: "s-deux", label: "Section deux", icon: Vote, children: [{ id: "s-enfant", label: "Sous-partie" }] },
];

let passageGrandEcran: () => void;
const grandEcran = { matches: false, addEventListener: jest.fn((_: string, f: () => void) => { passageGrandEcran = f; }), removeEventListener: jest.fn() };

beforeAll(() => {
    window.matchMedia = jest.fn().mockReturnValue(grandEcran);
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () {
        this.open = false;
        this.dispatchEvent(new Event("close"));
    };
});

const rendre = (actif = "s-enfant") => render(
    <AnchorSectionProvider initialId={actif}>
        <AnchorMenuLib sections={SECTIONS} />
        <div id="s-un" />
    </AnchorSectionProvider>,
);
const barre = () => screen.getByRole("button", { name: /Sous-partie|Section|Sections/ });
const panneau = () => document.querySelector("dialog")!;

describe("AnchorMenuLib", () => {
    it("dit où l'on est, avec la section parente d'une sous-partie", () => {
        rendre();

        expect(barre()).toHaveTextContent("Section deuxSous-partie");
    });

    it("ouvre le sommaire, verrouille la page et libère tout à la fermeture", () => {
        rendre("s-un");
        fireEvent.click(barre());
        expect(panneau().open).toBe(true);
        expect(document.body.style.overflow).toBe("hidden");

        fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
        expect(panneau().open).toBe(false);
        expect(document.body.style.overflow).toBe("");
    });

    it("se ferme quand on choisit une entrée ou qu'on touche à côté", () => {
        Element.prototype.scrollIntoView = jest.fn();
        rendre("s-deux");
        fireEvent.click(barre());
        fireEvent.click(screen.getByRole("link", { name: /Section un/ }));
        expect(panneau().open).toBe(false);

        fireEvent.click(barre());
        fireEvent.click(panneau());
        expect(panneau().open).toBe(false);
    });

    it("ne laisse pas la page verrouillée si la barre disparaît ouverte", () => {
        const { unmount } = rendre();
        fireEvent.click(barre());
        unmount();

        expect(document.body.style.overflow).toBe("");
    });

    it("se ferme quand l'écran devient large", () => {
        rendre();
        fireEvent.click(barre());
        grandEcran.matches = true;
        act(() => passageGrandEcran());

        expect(panneau().open).toBe(false);
        grandEcran.matches = false;
    });
});
