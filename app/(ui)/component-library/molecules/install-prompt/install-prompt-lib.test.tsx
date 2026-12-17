import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { InstallPromptLib } from "@/app/(ui)/component-library/molecules/install-prompt/install-prompt-lib";

describe("InstallPromptLib", () => {
    it("région nommée par son titre, sans interrompre les lecteurs d'écran", () => {
        render(<InstallPromptLib icon={<span />} title="Installer Mon application" description="Texte" onDismiss={() => {}} />);
        expect(screen.getByRole("region", { name: "Installer Mon application" })).toHaveTextContent("Texte");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("étapes : liste numérotée, dans l'ordre", () => {
        render(<InstallPromptLib icon={<span />} title="Installer" description="Texte" steps={["Partager", "Ajouter"]} onDismiss={() => {}} />);
        const items = within(screen.getByRole("list")).getAllByRole("listitem");
        expect(items.map((item) => item.textContent)).toEqual(["1Partager", "2Ajouter"]);
    });

    it("sans étapes ni action : ni liste, ni bouton d'installation", () => {
        render(<InstallPromptLib icon={<span />} title="Installer" description="Texte" onDismiss={() => {}} />);
        expect(screen.queryByRole("list")).not.toBeInTheDocument();
        expect(screen.getAllByRole("button")).toHaveLength(1);
    });

    it("flèche vers le bas seulement si demandée, ignorée des lecteurs d'écran", () => {
        const { container, rerender } = render(<InstallPromptLib icon={<span />} title="Installer" description="Texte" onDismiss={() => {}} />);
        expect(container.querySelector(".install-prompt-lib__pointer")).toBeNull();

        rerender(<InstallPromptLib icon={<span />} title="Installer" description="Texte" pointsDown onDismiss={() => {}} />);
        expect(container.querySelector(".install-prompt-lib__pointer")).toHaveAttribute("aria-hidden", "true");
    });

    it("action et fermeture", async () => {
        const onInstall = jest.fn();
        const onDismiss = jest.fn();
        render(
            <InstallPromptLib
                icon={<span />}
                title="Installer"
                description="Texte"
                action={{ label: "Installer l'application", onClick: onInstall }}
                onDismiss={onDismiss}
            />,
        );

        await userEvent.click(screen.getByRole("button", { name: "Installer l'application" }));
        expect(onInstall).toHaveBeenCalledTimes(1);

        await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });
});
