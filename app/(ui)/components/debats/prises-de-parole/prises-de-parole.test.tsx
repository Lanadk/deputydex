/** @jest-environment jsdom */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { segmentsCamps } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { PrisesDeParolePanel } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import type { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

const camp = (nom: string, mots: number) => ({ camp: nom, orateurs: 1, prisesDeParole: 1, mots, tempsSecondes: null });

const stats = (mots: number): PrisesDeParoleDTO => ({
    camps: [camp("RN", mots), camp("gouvernement", 10)],
    orateurs: [{ key: "PA1", acteurUid: "PA1", nom: "Jean Dupont", camp: "RN", prisesDeParole: 1, mots, tempsSecondes: null }],
    partChronometree: null,
});

beforeAll(() => {
    window.matchMedia ??= (query: string) => ({
        matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});

describe("segmentsCamps", () => {
    it("garde le Gouvernement parmi les camps détaillés et réunit les autres", () => {
        const segments = segmentsCamps([camp("RN", 30), camp("SOC", 20), camp("DEM", 10), camp("gouvernement", 1)], (c) => c.mots, 2);

        expect(segments.map((s) => [s.id, s.value])).toEqual([["RN", 30], ["gouvernement", 1], ["reste", 30]]);
    });
});

describe("PrisesDeParolePanel", () => {
    it("change de périmètre, et ne propose pas de temps quand il n'y en a pas", () => {
        render(<PrisesDeParolePanel perimetres={[{ id: "a", label: "Ce débat", stats: stats(40) }, { id: "b", label: "Toute la séance", stats: stats(90) }]} />);

        expect(screen.queryByRole("tab", { name: "Temps de parole" })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("tab", { name: "Toute la séance" }));

        expect(within(screen.getByRole("figure")).getByText("90")).toBeInTheDocument();
    });

    it("ne rend rien sans périmètre", () => {
        const { container } = render(<PrisesDeParolePanel perimetres={[]} />);

        expect(container).toBeEmptyDOMElement();
    });
});
