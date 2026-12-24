import { mockTextHeight } from "@/app/(ui)/component-library/_core/hooks/text-height.mock";
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";

describe("PageHeaderLib", () => {
    beforeEach(() => mockTextHeight(400));

    it("affiche le sous-titre entier, sans bouton, par défaut", () => {
        render(<PageHeaderLib title="Messages" subtitle="Les commandes de la boutique."/>);
        expect(screen.getByText("Les commandes de la boutique.")).not.toHaveClass("line-clamp-2");
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("coupe le sous-titre repliable et le déplie avec « En savoir plus »", async () => {
        render(<PageHeaderLib collapsible title="Messages" subtitle="Les commandes de la boutique."/>);
        const subtitle = screen.getByText("Les commandes de la boutique.");
        const toggle = screen.getByRole("button", { name: "En savoir plus" });
        expect(subtitle).toHaveClass("line-clamp-2");
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(toggle).toHaveAttribute("aria-controls", subtitle.parentElement?.id);

        await userEvent.click(toggle);

        expect(subtitle).not.toHaveClass("line-clamp-2");
        expect(screen.getByRole("button", { name: "Réduire" })).toHaveAttribute("aria-expanded", "true");
    });

    it("révèle le contenu complémentaire seulement une fois déplié", async () => {
        render(<PageHeaderLib collapsible collapsibleMore={<p>Une équipe compte au moins quinze personnes.</p>} title="Équipes" subtitle="Les équipes."/>);
        expect(screen.queryByText("Une équipe compte au moins quinze personnes.")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "En savoir plus" }));

        expect(screen.getByText("Une équipe compte au moins quinze personnes.")).toBeInTheDocument();
    });
});
