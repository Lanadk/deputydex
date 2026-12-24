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
        placer("s-deux", 100);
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
});
