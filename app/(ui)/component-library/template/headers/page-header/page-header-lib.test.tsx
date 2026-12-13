import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";

describe("PageHeaderLib", () => {
    it("affiche le sous-titre entier, sans bouton, par défaut", () => {
        render(<PageHeaderLib title="Scrutins" subtitle="Les votes de l'Assemblée."/>);
        expect(screen.getByText("Les votes de l'Assemblée.")).not.toHaveClass("line-clamp-2");
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("coupe le sous-titre repliable et le déplie avec « En savoir plus »", async () => {
        render(<PageHeaderLib collapsible title="Scrutins" subtitle="Les votes de l'Assemblée."/>);
        const subtitle = screen.getByText("Les votes de l'Assemblée.");
        const toggle = screen.getByRole("button", { name: "En savoir plus" });
        expect(subtitle).toHaveClass("line-clamp-2");
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(toggle).toHaveAttribute("aria-controls", subtitle.parentElement?.id);

        await userEvent.click(toggle);

        expect(subtitle).not.toHaveClass("line-clamp-2");
        expect(screen.getByRole("button", { name: "Réduire" })).toHaveAttribute("aria-expanded", "true");
    });

    it("révèle le contenu complémentaire seulement une fois déplié", async () => {
        render(<PageHeaderLib collapsible collapsibleMore={<p>Un groupe compte au moins quinze députés.</p>} title="Groupes" subtitle="Les groupes."/>);
        expect(screen.queryByText("Un groupe compte au moins quinze députés.")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "En savoir plus" }));

        expect(screen.getByText("Un groupe compte au moins quinze députés.")).toBeInTheDocument();
    });
});
