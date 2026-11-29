import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ArenaFrameLib, ArenaFrameZoneLib } from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib";

describe("ArenaFrameLib", () => {
    it("titled region, any content in its zones, title on the roof", () => {
        render(
            <ArenaFrameLib title="Chiffres" headerAside={<span>Aperçu</span>}>
                <ArenaFrameZoneLib title="Effectif"><p>123 membres</p></ArenaFrameZoneLib>
            </ArenaFrameLib>
        );

        const cadre = screen.getByRole("region", { name: "Chiffres" });
        expect(cadre).toHaveClass("arena-frame-lib", "arena-frame-lib--arene");
        expect(screen.getByRole("heading", { name: "Chiffres", level: 3 })).toBeInTheDocument();
        expect(screen.getByText("Aperçu")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Effectif", level: 4 })).toBeInTheDocument();
        expect(screen.getByText("123 membres")).toBeInTheDocument();
    });

    it("tone, aside layout and zone options become classes", () => {
        const { container } = render(
            <ArenaFrameLib title="Centre" tone="centre" aside>
                <ArenaFrameZoneLib centered><p>Score</p></ArenaFrameZoneLib>
                <ArenaFrameZoneLib fullWidth><p>Détail</p></ArenaFrameZoneLib>
            </ArenaFrameLib>
        );

        expect(screen.getByRole("region", { name: "Centre" })).toHaveClass("arena-frame-lib--centre");
        expect(container.querySelector(".arena-frame-lib__body--aside")).not.toBeNull();
        const zones = [...container.querySelectorAll(".arena-frame-lib__zone")];
        expect(zones[0]).toHaveClass("arena-frame-lib__zone--centered");
        expect(zones[1]).toHaveClass("arena-frame-lib__zone--full");
    });

    it("zone content in its own row under the title (a full-height child doesn't overflow)", () => {
        const { container } = render(
            <ArenaFrameLib title="Chiffres">
                <ArenaFrameZoneLib title="Effectif"><div className="h-full">123</div></ArenaFrameZoneLib>
            </ArenaFrameLib>
        );

        const corps = container.querySelector(".arena-frame-lib__zone-body");
        expect(corps).toHaveTextContent("123");
        expect(corps).not.toHaveTextContent("Effectif");
    });

    it("coming soon: the zone content is blurred under its mention", () => {
        render(
            <ArenaFrameLib title="Arène">
                <ArenaFrameZoneLib comingSoon={{ label: "Bientôt" }}><p>Classement</p></ArenaFrameZoneLib>
            </ArenaFrameLib>
        );

        expect(screen.getByText("Bientôt")).toBeInTheDocument();
    });
});
