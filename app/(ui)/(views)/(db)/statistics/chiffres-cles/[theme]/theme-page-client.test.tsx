import { render, screen } from "@testing-library/react";
import ThemePageClient from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-page-client";

jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: () => ({ legislature: { number: 17 } }) }));
jest.mock("@/app/(ui)/section-engine/loader", () => ({
    SectionBlockLoader: ({ section }: { section: { id: string } }) => <div data-testid="section">{section.id}</div>,
}));
jest.mock("next/navigation", () => ({ notFound: jest.fn(), usePathname: () => "/", useRouter: () => ({}) }));

describe("ThemePageClient", () => {
    it("ouvre un sommaire, petit écran compris, quand le thème a plusieurs sections", () => {
        render(<ThemePageClient slug="questions-gouvernement" />);

        expect(screen.getAllByTestId("section")).toHaveLength(3);
        expect(screen.getByRole("navigation", { name: /Sections/i })).toBeInTheDocument();
        expect(document.querySelector(".anchor-menu")).toBeInTheDocument();
    });

    it("reste en une colonne pour une section sans sous-thème", () => {
        render(<ThemePageClient slug="effectifs-groupes" />);

        expect(screen.getByTestId("section")).toBeInTheDocument();
        expect(screen.queryByRole("navigation", { name: /Sections/i })).not.toBeInTheDocument();
    });
});
