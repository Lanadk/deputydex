import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import GraphiqueClient from "@/app/(ui)/(views)/methodologie/graphiques/[id]/graphique-client";
import { sectionDuGraphique } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/sources-graphiques";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";
import { estFichierDuSite } from "@/app/domains/datasets/calcul-sql";
import { readFileSync } from "fs";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";
import { lignesDuPassage } from "@/app/(ui)/components/methodologie/panneau-sql";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";

// Le surligneur est publié en modules que Jest ne charge pas : ici, une ligne par <div>, avec les mêmes attributs.
jest.mock("react-syntax-highlighter", () => ({
    Prism: ({ children, lineProps }: { children: string; lineProps?: (n: number) => object }) => (
        <pre>{children.split("\n").map((ligne, i) => <div key={i} {...lineProps?.(i + 1)}>{ligne}</div>)}</pre>
    ),
}));
jest.mock("react-syntax-highlighter/dist/esm/styles/prism", () => ({ vscDarkPlus: {} }), { virtual: true });
// Le graphique lui-même est celui de la fiche député, testé là-bas.
jest.mock("@/app/(ui)/section-engine/loader", () => ({ SectionBlockLoader: () => null }));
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
        // Chaque fichier des étapes est demandé une fois, d'avance.
        expect(lire).toHaveBeenCalledTimes(new Set(graphique.etapes.map((e) => e.code.fichier)).size);
    });

    it("sur petit écran, fait avancer une étape à la fois", () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockReturnValue(new Promise(() => {}));
        render(<GraphiqueClient id={graphique.id} />);

        expect(screen.getByRole("button", { name: "Étape précédente" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Étape suivante" }));
        expect(screen.getByRole("heading", { name: seconde!.titre })).toBeInTheDocument();
    });

    it("affiche sur le site le même nom que dans la méthodologie", async () => {
        // Pour ces deux-là, le libellé arrive avec la donnée, pas dans la configuration du bloc.
        const libelleDansLaDonnee: Partial<Record<string, string>> = { "fidelite-au-groupe": "kpi-vote-fidelite", "score-d-activite": "detail-score" };
        jest.spyOn(deputesGateway, "getDeputeScore").mockResolvedValue({ composantes: [] } as never);
        jest.spyOn(deputesGateway, "getDeputeVoteStats").mockResolvedValue({ tauxFidelite: 90 } as never);
        const autrement: string[] = [];

        for (const { id, titre } of GRAPHIQUES) {
            const section = sectionDuGraphique(id)!;
            const donnee = libelleDansLaDonnee[id];
            const bloc = donnee
                ? (await section.gatewayFn!({ uid: "PA1", legislature: 17 }) as Record<string, unknown>)[donnee]
                : section.blocks[0];
            if (!JSON.stringify(bloc).toLowerCase().includes(titre.toLowerCase())) autrement.push(id);
        }

        expect(autrement).toEqual([]);
    });

    it("dit en haut de page de quel graphique on parle", () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockReturnValue(new Promise(() => {}));
        render(<GraphiqueClient id={graphique.id} />);

        expect(screen.getByText(graphique.titre)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Méthodologie/ })).toHaveAttribute("href", `/methodologie#${graphique.theme}`);
    });

    it("propose de réessayer si le code ne se charge pas", async () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockRejectedValue(new Error("réseau"));
        render(<GraphiqueClient id={graphique.id} />);

        expect((await screen.findAllByRole("button", { name: "Réessayer" })).length).toBeGreaterThan(0);
    });

    it("retrouve le bloc affiché par chaque page", () => {
        for (const { id } of GRAPHIQUES) expect([id, sectionDuGraphique(id)?.blocks.length]).toEqual([id, 1]);
    });

    it("trouve dans les fichiers de ce dépôt chaque passage qu'une page annonce", () => {
        const passages = GRAPHIQUES.flatMap((g) => g.etapes.map((e) => e.code)).filter((code) => estFichierDuSite(code.fichier));

        expect(passages.length).toBeGreaterThan(0);
        for (const { fichier, passage } of passages) {
            expect([passage, lignesDuPassage(readFileSync(fichier, "utf-8"), passage) !== null]).toEqual([passage, true]);
        }
    });

    it("affiche chaque page, jusqu'à la figure de sa dernière étape", () => {
        jest.spyOn(datasetsGateway, "getCalculSql").mockReturnValue(new Promise(() => {}));
        for (const { id, etapes } of GRAPHIQUES) {
            const { unmount } = render(<GraphiqueClient id={id} />);
            for (let i = 1; i < etapes.length; i++) fireEvent.click(screen.getByRole("button", { name: "Étape suivante" }));
            expect(screen.getByRole("heading", { name: etapes.at(-1)!.titre })).toBeInTheDocument();
            unmount();
        }
    });

    it("ne surligne qu'entre deux balises, ouvertes et fermées une seule fois", () => {
        const balise = "  -- [etape:x]\n  a\n  b\n  -- [/etape:x]";
        expect(lignesDuPassage(balise, "x")).toEqual([2, 3]);
        expect(lignesDuPassage(balise, "autre")).toBeNull();
        expect(lignesDuPassage("-- [etape:x]\na", "x")).toBeNull();
        expect(lignesDuPassage(`${balise}\n${balise}`, "x")).toBeNull();
    });
});
