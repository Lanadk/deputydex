import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ArenaBadgeCaseLib, ArenaBadgeCaseItem } from "@/app/(ui)/components/arena/arena-badge-case-lib";

const BADGES: ArenaBadgeCaseItem[] = [
    { id: "tribun", variant: "micro", label: "Tribun", description: "Parle beaucoup.", earnedOn: "2 avril 2025" },
    { id: "frondeur", variant: "eclair", label: "Frondeur", description: "Contre son groupe." },
    { id: "noctambule", variant: "lune", label: "Noctambule", description: "Vote la nuit.", locked: true },
];

describe("ArenaBadgeCaseLib", () => {
    it("titles the case and counts the earned badges", () => {
        render(<ArenaBadgeCaseLib badges={BADGES} />);

        const etui = screen.getByRole("region", { name: "Badges" });
        expect(within(etui).getByRole("heading", { name: "Badges" })).toBeInTheDocument();
        expect(within(etui).getByText("2 / 3 obtenus")).toBeInTheDocument();
        const barre = within(etui).getByRole("progressbar", { name: "Badges obtenus" });
        expect(barre).toHaveAttribute("aria-valuenow", "2");
        expect(barre).toHaveAttribute("aria-valuemax", "3");
    });

    it("renders one keyboard-reachable badge per item, locked ones marked as not earned", () => {
        render(<ArenaBadgeCaseLib badges={BADGES} />);

        expect(screen.getAllByRole("listitem")).toHaveLength(3);
        expect(screen.getByRole("button", { name: "Tribun" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Noctambule (non obtenu)" })).toBeInTheDocument();
    });

    it("puts earned badges first and locked ones last, keeping their order", () => {
        render(<ArenaBadgeCaseLib badges={[BADGES[2]!, BADGES[0]!, BADGES[1]!]} />);

        expect(screen.getAllByRole("img").map((i) => i.getAttribute("aria-label")))
            .toEqual(["Tribun", "Frondeur", "Noctambule (non obtenu)"]);
    });

    it("shows labels under the badges on demand only", () => {
        const { rerender, container } = render(<ArenaBadgeCaseLib badges={BADGES} />);
        expect(container.querySelector(".arena-badge-labeled-lib__label")).toBeNull();

        rerender(<ArenaBadgeCaseLib badges={BADGES} showLabels />);
        expect(container.querySelectorAll(".arena-badge-labeled-lib__label")).toHaveLength(3);
    });

    it("custom title, progress hidden on demand", () => {
        render(<ArenaBadgeCaseLib title="Succès" badges={BADGES} showProgress={false} />);

        expect(screen.getByRole("region", { name: "Succès" })).toBeInTheDocument();
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });

    it("badges only: one zone, no zone title", () => {
        const { container } = render(<ArenaBadgeCaseLib badges={BADGES} />);

        expect(container.querySelectorAll(".arena-frame-lib__zone")).toHaveLength(1);
        expect(screen.queryByRole("heading", { name: "Badges", level: 4 })).not.toBeInTheDocument();
    });

    it("arena card: score, badges and details zones, badges titled", () => {
        const { container } = render(
            <ArenaBadgeCaseLib
                title="Arène du député"
                badges={BADGES}
                score={<p>Score 60</p>}
                details={<p>Détail du score</p>}
            />
        );

        const zones = [...container.querySelectorAll(".arena-frame-lib__zone")].map((z) => z.className);
        expect(zones).toEqual([
            expect.stringContaining("--score"),
            expect.stringContaining("--badges"),
            expect.stringContaining("--details"),
        ]);
        expect(container.querySelector(".arena-frame-lib__body--aside")).not.toBeNull();
        expect(screen.getByText("Score 60")).toBeInTheDocument();
        expect(screen.getByText("Détail du score")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Badges", level: 4 })).toBeInTheDocument();
    });

    it("highlights: in the badges zone, above them, badges on two rows without title", () => {
        const { container } = render(
            <ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} highlights={<p>17e législature</p>} details={<p>Onglets</p>} />
        );

        const zones = [...container.querySelectorAll(".arena-frame-lib__zone")];
        expect(zones.map((z) => z.className)).toEqual([
            expect.stringContaining("--score"),
            expect.stringContaining("--with-highlights"),
            expect.stringContaining("--details"),
        ]);
        expect(within(zones[1] as HTMLElement).getByText("17e législature")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Badges", level: 4 })).not.toBeInTheDocument();
        const grille = container.querySelector<HTMLElement>(".arena-badge-case-lib__grid");
        expect(grille?.style.getPropertyValue("--arena-badge-case-cols")).toBe("2");
    });

    it("highlights: blurring the badges leaves the highlights readable", () => {
        render(
            <ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} highlights={<p>17e législature</p>} comingSoon={{ zones: ["badges"] }} />
        );

        expect(screen.getAllByText("Disponible bientôt")).toHaveLength(1);
        expect(screen.getByText("17e législature").closest(".coming-soon")).toBeNull();
    });

    it("score details: closed by default, no zone", () => {
        const { container } = render(<ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} highlights={<p>17e législature</p>} />);

        expect(container.querySelector(".arena-badge-case-lib__zone--score-details")).toBeNull();
        expect(container.querySelector(".arena-badge-case-lib--score-details")).toBeNull();
    });

    it("score details: open, inside the score zone (which extends over the badges), titled, with the id the button points to", () => {
        const { container } = render(
            <ArenaBadgeCaseLib
                badges={BADGES}
                score={<p>Score 60</p>}
                highlights={<p>17e législature</p>}
                scoreDetails={<p>Votes solennels</p>}
                scoreDetailsTitle="Classement par thème"
                scoreDetailsId="detail-score"
            />
        );

        const zones = [...container.querySelectorAll(".arena-frame-lib__zone")];
        expect(zones.map((z) => z.className)).toEqual([
            expect.stringContaining("--score"),
            expect.stringContaining("--with-highlights"),
        ]);
        const detail = screen.getByRole("region", { name: "Classement par thème" });
        expect(detail).toHaveAttribute("id", "detail-score");
        expect(zones[0]).toContainElement(detail);
        expect(within(detail).getByText("Votes solennels")).toBeInTheDocument();
        expect(container.querySelector(".arena-badge-case-lib--score-details")).not.toBeNull();
    });

    it("score details: on close, kept (hidden) until the end of the closing animation", () => {
        const carte = (detail?: React.ReactNode) => (
            <ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} scoreDetails={detail} scoreDetailsTitle="Classement par thème" />
        );
        const { container, rerender } = render(carte(<p>Votes solennels</p>));

        rerender(carte());
        const detail = container.querySelector(".arena-badge-case-lib__score-details");
        expect(detail).toHaveAttribute("aria-hidden", "true");
        expect(detail).toHaveTextContent("Votes solennels");
        expect(container.querySelector(".arena-badge-case-lib--score-details-fermeture")).not.toBeNull();

        fireEvent.animationEnd(detail as Element);
        expect(container.querySelector(".arena-badge-case-lib__score-details")).toBeNull();
        expect(container.querySelector(".arena-badge-case-lib--score-details")).toBeNull();
    });

    it("score details: action on the title line", () => {
        render(
            <ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} scoreDetails={<p>Votes solennels</p>}
                scoreDetailsTitle="Classement par thème" scoreDetailsAction={<a href="/methodologie">Méthodologie</a>} />
        );

        const titre = screen.getByRole("heading", { name: "Classement par thème" });
        expect(titre.parentElement).toContainElement(screen.getByRole("link", { name: "Méthodologie" }));
    });

    it("score details: no score, no place for them", () => {
        const { container } = render(<ArenaBadgeCaseLib badges={BADGES} scoreDetails={<p>Votes solennels</p>} />);

        expect(screen.queryByText("Votes solennels")).not.toBeInTheDocument();
        expect(container.querySelector(".arena-badge-case-lib--score-details")).toBeNull();
    });

    it("without highlights: badges on two rows", () => {
        const { container } = render(<ArenaBadgeCaseLib badges={BADGES} score={<p>Score 60</p>} />);

        const grille = container.querySelector<HTMLElement>(".arena-badge-case-lib__grid");
        expect(grille?.style.getPropertyValue("--arena-badge-case-cols")).toBe("2");
    });

    it("tone: red arena roof by default, light blue « centre » on demand", () => {
        const { rerender } = render(<ArenaBadgeCaseLib badges={BADGES} />);
        expect(screen.getByRole("region", { name: "Badges" })).toHaveClass("arena-frame-lib--arene");

        rerender(<ArenaBadgeCaseLib badges={BADGES} tone="centre" />);
        expect(screen.getByRole("region", { name: "Badges" })).toHaveClass("arena-frame-lib--centre");
    });

    it("empty case: message, no grid, no counter", () => {
        render(<ArenaBadgeCaseLib badges={[]} emptyLabel="Pas encore de badge." />);

        expect(screen.getByText("Pas encore de badge.")).toBeInTheDocument();
        expect(screen.queryByRole("list")).not.toBeInTheDocument();
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });
});
