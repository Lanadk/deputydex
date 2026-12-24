import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import GraphiqueClient from "@/app/(ui)/(views)/methodologie/graphiques/[id]/graphique-client";
import { sectionDuGraphique } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/figure-graphique";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";
import { lignesDuPassage } from "@/app/(ui)/components/methodologie/panneau-sql";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";

// Le surligneur est publié en modules que Jest ne charge pas : ici, une ligne par <div>, avec les mêmes attributs.
jest.mock("react-syntax-highlighter", () => ({
    Prism: ({ children, lineProps }: { children: string; lineProps?: (n: number) => object }) => (
        <pre>{children.split("\n").map((ligne, i) => <div key={i} {...lineProps?.(i + 1)}>{ligne}</div>)}</pre>
    ),
}));
jest.mock("react-syntax-highlighter/dist/esm/styles/prism", () => ({ vscDarkPlus: {} }), { virtual: true });
// Le graphique lui-même est celui de la fiche député, testé là-bas.
jest.mock("@/app/(ui)/section-engine/loader", () => ({ SectionBlockLoader: () => null }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: () => ({ legislature: null }) }));
jest.mock("@/app/(ui)/component-library/template/base-layout/base-layout-lib", () => ({
    BaseLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe("page d'un graphique", () => {
    const graphique = GRAPHIQUES_PRESENCE_DEPUTE[0]!;
    const [premiere, seconde] = graphique.etapes;
    afterEach(() => jest.restoreAllMocks());

    it("montre pour l'étape choisie le SQL concerné, surligné, sans le recharger", async () => {
        const lire = jest.spyOn(datasetsGateway, "getCalculSql").mockResolvedValue({
            fichier: "f",
            sql: ["-- entête", `-- [etape:${premiere!.code.passage}]`, "SELECT 1", `-- [/etape:${premiere!.code.passage}]`,
                `-- [etape:${seconde!.code.passage}]`, "SELECT 2", `-- [/etape:${seconde!.code.passage}]`].join("\n"),
        });
        const { container } = render(<GraphiqueClient id={graphique.id} />);
        await screen.findAllByLabelText(premiere!.code.fichier);

        expect(lire).toHaveBeenCalledWith(premiere!.code.fichier);
        expect(container.querySelector("[data-surligne]")).toHaveAttribute("data-ligne", "3");

        fireEvent.click(screen.getByRole("button", { name: new RegExp(seconde!.titre) }));
        expect(container.querySelector("[data-surligne]")).toHaveAttribute("data-ligne", "6");
        expect(lire).toHaveBeenCalledTimes(1);
    });

    it("sur petit écran, fait avancer une étape à la fois", () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockReturnValue(new Promise(() => {}));
        render(<GraphiqueClient id={graphique.id} />);

        expect(screen.getByRole("button", { name: "Étape précédente" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Étape suivante" }));
        expect(screen.getByRole("heading", { name: seconde!.titre })).toBeInTheDocument();
    });

    it("permet de passer au graphique voisin", () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockReturnValue(new Promise(() => {}));
        render(<GraphiqueClient id={graphique.id} />);

        const suivant = GRAPHIQUES_PRESENCE_DEPUTE[1]!;
        expect(screen.getByRole("link", { name: `Graphique suivant : ${suivant.titre}` })).toHaveAttribute("href", `/methodologie/graphiques/${suivant.id}`);
    });

    it("propose de réessayer si le code ne se charge pas", async () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockRejectedValue(new Error("réseau"));
        render(<GraphiqueClient id={graphique.id} />);

        expect((await screen.findAllByRole("button", { name: "Réessayer" })).length).toBeGreaterThan(0);
    });

    it("retrouve le graphique de la fiche député de chaque page", () => {
        for (const { id } of GRAPHIQUES_PRESENCE_DEPUTE) expect(sectionDuGraphique(id)?.blocks).toHaveLength(1);
    });

    it("ne surligne qu'entre deux balises, ouvertes et fermées une seule fois", () => {
        const balise = "  -- [etape:x]\n  a\n  b\n  -- [/etape:x]";
        expect(lignesDuPassage(balise, "x")).toEqual([2, 3]);
        expect(lignesDuPassage(balise, "autre")).toBeNull();
        expect(lignesDuPassage("-- [etape:x]\na", "x")).toBeNull();
        expect(lignesDuPassage(`${balise}\n${balise}`, "x")).toBeNull();
    });
});
