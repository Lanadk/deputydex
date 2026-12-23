import { render, screen } from "@testing-library/react";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";

describe("LinkCardLib", () => {
    it("rend toute la carte cliquable, avec son liseré de couleur", () => {
        render(<LinkCardLib href="/x" title="Titre" subtitle="Date" description="Détail" footer="3 orateurs" action="Lire" color="var(--c)" />);

        const lien = screen.getByRole("link");
        expect(lien).toHaveAttribute("href", "/x");
        expect(lien).toHaveClass("link-card-lib--accent");
        expect(lien).toHaveTextContent("TitreDateDétail3 orateursLire");
    });
});
