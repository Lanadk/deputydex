import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { CalculPasAPas } from "@/app/(ui)/components/methodologie/calcul/calcul-pas-a-pas";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";

jest.mock("@/app/(ui)/components/methodologie/calcul/panneau-sql", () => ({ PanneauSql: () => null }));

describe("CalculPasAPas", () => {
    it("amène l'étape cliquée à la ligne de lecture, pour que le défilement reparte d'elle", () => {
        const defiler = jest.fn();
        Element.prototype.scrollIntoView = defiler;
        const etapes = GRAPHIQUES[0]!.etapes;
        render(<CalculPasAPas etapes={etapes} />);

        const bouton = screen.getByRole("button", { name: new RegExp(etapes.at(-1)!.titre) });
        fireEvent.click(bouton);

        expect(bouton).toHaveAttribute("aria-current", "step");
        expect(defiler).toHaveBeenCalledWith({ block: "start", behavior: "smooth" });
        expect(defiler.mock.contexts[0]).toBe(bouton.parentElement);
    });

    it("pendant le trajet vers l'étape cliquée, n'affiche pas celles qu'il traverse", () => {
        window.matchMedia = jest.fn((requete: string) => ({ matches: requete.includes("min-width") })) as unknown as typeof window.matchMedia;
        Element.prototype.scrollIntoView = jest.fn();
        const { container } = render(<CalculPasAPas etapes={GRAPHIQUES[0]!.etapes} />);
        const items = [...container.querySelectorAll<HTMLElement>("[data-step]")];
        const placer = (premier: number) => items.forEach((el, i) => {
            el.getBoundingClientRect = () => ({ top: premier + i * 256 }) as DOMRect;
        });
        const lue = () => items.findIndex((el) => el.querySelector("[aria-current]"));
        const derniere = items.length - 1;

        placer(160);
        fireEvent.click(items[derniere]!.querySelector("button")!);
        placer(160 - 256);
        fireEvent.scroll(window);
        expect(lue()).toBe(derniere);

        fireEvent.wheel(window);
        fireEvent.scroll(window);
        expect(lue()).toBe(1);
    });

    it("au défilement, lit la dernière étape arrivée en haut de l'écran : la première tant qu'aucune autre n'y est", () => {
        window.matchMedia = jest.fn().mockReturnValue({ matches: true });
        const etapes = GRAPHIQUES[0]!.etapes;
        const { container } = render(<CalculPasAPas etapes={etapes} />);
        const items = [...container.querySelectorAll<HTMLElement>("[data-step]")];
        const placer = (premier: number) => items.forEach((el, i) => {
            el.getBoundingClientRect = () => ({ top: premier + i * 256 }) as DOMRect;
        });
        const lue = () => items.findIndex((el) => el.querySelector("[aria-current]"));

        // La section vient d'être amenée en haut : la deuxième étape est au milieu de l'écran, sans être lue.
        placer(160);
        fireEvent.scroll(window);
        expect(lue()).toBe(0);

        placer(160 - 256);
        fireEvent.scroll(window);
        expect(lue()).toBe(1);
    });
});
