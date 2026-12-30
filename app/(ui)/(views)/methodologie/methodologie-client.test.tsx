import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import MethodologieClient from "@/app/(ui)/(views)/methodologie/methodologie-client";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";

jest.mock("lana-ui", () => ({
    ...jest.requireActual<typeof import("lana-ui")>("lana-ui"),
    BaseLayoutLib: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const apercu = () => screen.getByRole("complementary", { name: "Aperçu de la méthodologie" });
const rayon = (titre: string) => screen.getByRole("region", { name: titre });
const chercher = (texte: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value: texte } });

describe("bibliothèque des méthodologies", () => {
    it("range chaque graphique dans le rayon de son thème", () => {
        render(<MethodologieClient />);

        for (const graphique of GRAPHIQUES) {
            const theme = METHODOLOGIE_THEMES.find((t) => t.id === graphique.theme)!;
            const lien = within(rayon(theme.title)).getByRole("link", { name: new RegExp(graphique.montre.replace("?", "\\?")) });
            expect(lien).toHaveAttribute("href", cheminGraphique(graphique.id));
        }
    });

    it("montre l'aperçu du graphique survolé", () => {
        render(<MethodologieClient />);
        const dernier = GRAPHIQUES.at(-1)!;
        expect(apercu()).toHaveTextContent(GRAPHIQUES[0]!.montre);

        fireEvent.mouseEnter(screen.getByRole("link", { name: new RegExp(dernier.montre.replace("?", "\\?")) }));

        expect(apercu()).toHaveTextContent(dernier.etapes[0]!.titre);
        expect(within(apercu()).getByRole("link", { name: /Ouvrir la méthodologie/ })).toHaveAttribute("href", cheminGraphique(dernier.id));
    });

    it("cherche sans tenir compte des accents, et dit quand rien ne correspond", () => {
        render(<MethodologieClient />);

        chercher("remuneration");
        expect(screen.getByRole("region", { name: "Rémunération" })).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Groupes politiques" })).not.toBeInTheDocument();

        chercher("zzz");
        expect(screen.getByText(/Aucune méthodologie ne correspond/)).toBeInTheDocument();
    });

    it("liste les méthodologies à venir, avec leur page", () => {
        render(<MethodologieClient />);

        const lien = within(rayon("Travail parlementaire")).getByRole("link", { name: "Amendements déposés", hidden: true });

        expect(lien).toHaveAttribute("href", "/methodologie/graphiques/un-depute-amendements-deposes");
    });

    it("retrouve un graphique par le nom d'une de ses règles", () => {
        render(<MethodologieClient />);

        chercher("retenue sur l'indemnité");

        expect(screen.getByRole("region", { name: "Rémunération" })).toBeInTheDocument();
    });
});
