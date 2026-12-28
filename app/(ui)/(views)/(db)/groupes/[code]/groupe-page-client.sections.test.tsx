import React from "react";
import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

jest.mock("@/app/(ui)/providers/legislature-provider", () => ({
    useLegislature: () => ({
        legislature: { number: 17 },
        legislatures: [{ number: 17 }],
        setUnavailableLegislatureNumbers: jest.fn(),
    }),
}));
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateway: {
        getGroupeInfos: jest.fn().mockResolvedValue({ label: "Rassemblement National" }),
        getGroupeLegislatures: jest.fn().mockResolvedValue([17]),
        getGroupeBadges: () => Promise.resolve([]),
        getGroupeScore: () => Promise.resolve({ score: null, rang: null, effectif: null, composantes: [] }),
    },
}));

// Deux sections : l'une répond tout de suite, l'autre jamais tant que le test ne la libère pas.
let mockReleaseSlow: (data: Record<string, unknown>) => void = () => {};
jest.mock("@/app/(ui)/(views)/(db)/groupes/[code]/config", () => {
    const section = (id: string, label: string, gatewayFn: () => Promise<unknown>) => ({
        id, label, icon: () => null, cols: 1, gatewayFn,
        blocks: [{ type: "paragraph", dataId: id, render: () => [] }],
    });
    const sections = [
        section("rapide", "Rapide", () => Promise.resolve({ rapide: "Données rapides" })),
        section("lente", "Lente", () => new Promise((resolve) => { mockReleaseSlow = resolve; })),
    ];
    return { GROUPE_ONGLETS: [{ id: "onglet", label: "Onglet", icon: () => null, sections }], GROUPES_SECTIONS: sections };
});
// Rendu des blocs remplacé (ses graphiques importent des modules ESM) : affiche l'état de chargement ou la donnée du bloc.
// react-activity-calendar est publié en ESM seul.
jest.mock("@/app/(ui)/component-library/molecules/activity-calendar/activity-calendar-lib", () => ({ ActivityCalendarLib: () => null }));
jest.mock("@/app/(ui)/section-engine/runtime/block-section-renderer", () => ({
    BlockSectionRenderer: ({ block, dataMap, loading }: { block: { dataId: string }; dataMap: Record<string, string>; loading: boolean }) =>
        <p>{loading ? `Chargement de ${block.dataId}` : dataMap[block.dataId]}</p>,
}));
jest.mock("@/app/(ui)/component-library/template/sections/tab-section/tab-panel-lib", () => ({
    TabPanelLib: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
jest.mock("@/app/(ui)/components/groups/fiche/groupe-arena-roof", () => ({
    GroupeArenaRoof: ({ groupeInfos }: { groupeInfos: { label: string } }) => <h1>{groupeInfos.label}</h1>,
}));

import GroupePageClient from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-page-client";
import { NotificationProvider } from "@/app/(ui)/component-library/molecules/notification/notification-lib";

// jsdom ne charge pas le CSS : `toBeVisible` ne voit pas la classe Tailwind `hidden`, on la cherche donc dans les parents.
const isShown = (element: HTMLElement) => element.closest(".hidden") === null;

describe("GroupePageClient — rendu progressif des sections", () => {
    it("une section lente n'empêche pas l'affichage d'une section rapide", async () => {
        render(<NotificationProvider><GroupePageClient code="RN" /></NotificationProvider>);

        expect(isShown(await screen.findByText("Données rapides"))).toBe(true);
        expect(isShown(screen.getByText("Chargement de lente"))).toBe(true);

        await act(async () => mockReleaseSlow({ lente: "Données lentes" }));

        expect(isShown(await screen.findByText("Données lentes"))).toBe(true);
    });
});
