import React from "react";
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ArenaBadgeCaseLib, ArenaBadgeCaseItem } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib";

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
        render(<ArenaBadgeCaseLib badges={[BADGES[2], BADGES[0], BADGES[1]]} />);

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

        expect(container.querySelectorAll(".arena-badge-case-lib__zone")).toHaveLength(1);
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

        const zones = [...container.querySelectorAll(".arena-badge-case-lib__zone")].map((z) => z.className);
        expect(zones).toEqual([
            expect.stringContaining("--score"),
            expect.stringContaining("--badges"),
            expect.stringContaining("--details"),
        ]);
        expect(container.querySelector(".arena-badge-case-lib__body--with-score")).not.toBeNull();
        expect(screen.getByText("Score 60")).toBeInTheDocument();
        expect(screen.getByText("Détail du score")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Badges", level: 4 })).toBeInTheDocument();
    });

    it("tone: red arena roof by default, light blue « centre » on demand", () => {
        const { rerender } = render(<ArenaBadgeCaseLib badges={BADGES} />);
        expect(screen.getByRole("region", { name: "Badges" })).toHaveClass("arena-badge-case-lib--arene");

        rerender(<ArenaBadgeCaseLib badges={BADGES} tone="centre" />);
        expect(screen.getByRole("region", { name: "Badges" })).toHaveClass("arena-badge-case-lib--centre");
    });

    it("empty case: message, no grid, no counter", () => {
        render(<ArenaBadgeCaseLib badges={[]} emptyLabel="Pas encore de badge." />);

        expect(screen.getByText("Pas encore de badge.")).toBeInTheDocument();
        expect(screen.queryByRole("list")).not.toBeInTheDocument();
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });
});
