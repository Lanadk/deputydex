import { render, screen } from "@testing-library/react";
import { HeroPanelLib } from "@/app/(ui)/component-library/molecules/hero-panel/hero-panel-lib";

describe("HeroPanelLib", () => {
    it("porte le titre de la page, son sur-titre et ses informations", () => {
        render(<HeroPanelLib title="Titre" eyebrow="Rubrique" color="var(--c)">Détail</HeroPanelLib>);

        expect(screen.getByRole("heading", { level: 1, name: "Titre" })).toBeInTheDocument();
        expect(screen.getByText("Rubrique")).toBeInTheDocument();
        expect(screen.getByRole("banner")).toHaveTextContent("Détail");
    });
});
