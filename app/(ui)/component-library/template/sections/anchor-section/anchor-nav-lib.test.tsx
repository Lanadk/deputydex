import { Users } from "lucide-react";
import React, { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Gauge } from "lucide-react";
import { AnchorNavLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-nav-lib";
import { AnchorSectionProvider } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-provider";

const placer = (id: string, top: number) =>
    jest.spyOn(document.getElementById(id)!, "getBoundingClientRect").mockReturnValue({ top } as DOMRect);

const defiler = () => act(async () => {
    window.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => requestAnimationFrame(resolve));
});
const SECTIONS = [
    { id: "s-un", label: "Section un", icon: Gauge },
    { id: "s-deux", label: "Section deux", icon: Gauge },
];

/** Sections rendues seulement après coup, comme les Chiffres clés (spinner tant que les données chargent). */
function Page() {
    const [ready, setReady] = useState(false);
    return (
        <AnchorSectionProvider initialId="s-un">
            <AnchorNavLib sections={SECTIONS} />
            <button onClick={() => setReady(true)}>charger</button>
            {ready && SECTIONS.map((s) => <div key={s.id} id={s.id} />)}
        </AnchorSectionProvider>
    );
}

describe("AnchorNavLib", () => {
    const actif = (label: string) => screen.getByText(label).closest("a");

    async function charger() {
        render(<Page />);
        await act(async () => {
            screen.getByText("charger").click();
        });
        placer("s-un", -900);
        placer("s-deux", 10);
    }

    it("suit le défilement même quand les sections apparaissent après le montage de la nav", async () => {
        await charger();
        await defiler();

        expect(actif("Section deux")).toHaveClass("sidebar-link--active");
        expect(actif("Section un")).not.toHaveClass("sidebar-link--active");
    });

    it("garde l'entrée cliquée jusqu'à ce qu'on défile soi-même", async () => {
        Element.prototype.scrollIntoView = jest.fn();
        await charger();
        await act(async () => {
            screen.getByText("Section un").click();
        });
        await defiler();
        expect(actif("Section un")).toHaveClass("sidebar-link--active");

        window.dispatchEvent(new Event("wheel"));
        await defiler();
        expect(actif("Section deux")).toHaveClass("sidebar-link--active");
    });

    it("rend les sous-entrées et libère l'entrée cliquée à la fin du défilement", async () => {
        Element.prototype.scrollIntoView = jest.fn();
        render(
            <AnchorSectionProvider initialId="p">
                <AnchorNavLib sections={[{ id: "p", label: "Parent", icon: Users, children: [{ id: "e", label: "Enfant" }] }]} />
                <div id="p" />
                <div id="e" />
            </AnchorSectionProvider>,
        );
        placer("p", -500);
        placer("e", 10);
        await act(async () => {
            screen.getByText("Parent").click();
        });
        await defiler();
        expect(actif("Parent")).toHaveClass("sidebar-link--active");

        window.dispatchEvent(new Event("scrollend"));
        await defiler();
        expect(actif("Enfant")).toHaveClass("sidebar-link--active");
    });

    it("fait défiler un long sommaire jusqu'à l'entrée active", async () => {
        const boite = document.body.appendChild(document.createElement("div"));
        Object.defineProperties(boite, { scrollHeight: { value: 500 }, clientHeight: { value: 100 } });
        jest.spyOn(boite, "getBoundingClientRect").mockReturnValue({ top: 0, bottom: 100 } as DOMRect);
        const rect = jest.spyOn(HTMLAnchorElement.prototype, "getBoundingClientRect")
            .mockReturnValue({ top: 180, bottom: 200 } as DOMRect);

        render(
            <AnchorSectionProvider initialId="s-un">
                <AnchorNavLib sections={SECTIONS} />
            </AnchorSectionProvider>,
            { container: boite },
        );
        expect(boite.scrollTop).toBe(100);
        rect.mockRestore();
    });
});
