import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
// Rendu des blocs remplacé (ses graphiques importent des modules ESM) : c'est le chargeur qui est testé ici.
jest.mock("@/app/(ui)/section-engine/runtime/block-section-renderer", () => ({
    BlockSectionRenderer: () => <p>Contenu de la section</p>,
}));

import { SectionBlockLoader } from "@/app/(ui)/section-engine/runtime/section-block-loader";
import type { PageSection } from "@/app/(ui)/section-engine/core/page-section.types";
import type { SectionOf } from "@/app/(ui)/section-engine/core/block-renderer.types";

const RENDERERS = { paragraph: () => null };

const sectionWith = (gatewayFn: PageSection["gatewayFn"]): SectionOf<"paragraph"> => ({
    id: "membres",
    label: "Membres",
    icon: () => null,
    cols: 1,
    gatewayFn,
    blocks: [{ type: "paragraph", items: [{ type: "text", content: "Contenu de la section" }] }],
} as unknown as SectionOf<"paragraph">);

describe("SectionBlockLoader — échec du chargement", () => {
    it("affiche l'erreur à la place des blocs", async () => {
        const gatewayFn = jest.fn().mockRejectedValue(new Error("500"));

        render(<SectionBlockLoader renderers={RENDERERS} section={sectionWith(gatewayFn)} params={{}} />);

        expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger « Membres » pour le moment.");
        expect(screen.queryByText("Contenu de la section")).not.toBeInTheDocument();
    });

    it("« Réessayer » relance le chargement et affiche les blocs s'il réussit", async () => {
        const gatewayFn = jest.fn().mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce({});

        render(<SectionBlockLoader renderers={RENDERERS} section={sectionWith(gatewayFn)} params={{}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Réessayer" }));

        expect(await screen.findByText("Contenu de la section")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
        expect(gatewayFn).toHaveBeenCalledTimes(2);
    });
});

describe("SectionBlockLoader — section lazy", () => {
    let reportIntersection: (isIntersecting: boolean) => void = () => {};

    beforeEach(() => {
        globalThis.IntersectionObserver = jest.fn((cb: IntersectionObserverCallback) => {
            reportIntersection = (isIntersecting) => cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
            return { observe: jest.fn(), disconnect: jest.fn() };
        }) as unknown as typeof IntersectionObserver;
    });
    afterEach(() => {
        Reflect.deleteProperty(globalThis, "IntersectionObserver");
    });

    it("ne demande ses données qu'à l'approche de l'écran", async () => {
        const gatewayFn = jest.fn().mockResolvedValue({});

        render(<SectionBlockLoader renderers={RENDERERS} section={{ ...sectionWith(gatewayFn), lazy: true }} params={{}} />);

        expect(screen.getByRole("heading", { name: "Membres" })).toBeInTheDocument();
        expect(gatewayFn).not.toHaveBeenCalled();

        await act(async () => reportIntersection(true));

        expect(gatewayFn).toHaveBeenCalledTimes(1);
    });

    it("sans lazy, demande ses données dès le montage", async () => {
        const gatewayFn = jest.fn().mockResolvedValue({});

        render(<SectionBlockLoader renderers={RENDERERS} section={sectionWith(gatewayFn)} params={{}} />);

        expect(gatewayFn).toHaveBeenCalledTimes(1);
        expect(globalThis.IntersectionObserver).not.toHaveBeenCalled();
        expect(await screen.findByText("Contenu de la section")).toBeInTheDocument();
    });
});
