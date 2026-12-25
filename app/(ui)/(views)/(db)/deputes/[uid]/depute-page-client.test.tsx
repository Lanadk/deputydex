import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

const mockSetUnavailable = jest.fn();
jest.mock("@/app/(ui)/providers/legislature-provider", () => ({
    useLegislature: () => ({
        legislature: { number: 17 },
        legislatures: [{ number: 16 }, { number: 17 }],
        setUnavailableLegislatureNumbers: mockSetUnavailable,
    }),
}));
jest.mock("@/app/(ui)/gateways/deputes/deputes.gateway", () => ({
    deputesGateway: {
        getDeputeIdentity: jest.fn(),
        getDeputeLegislatures: jest.fn(),
        getDeputeBadges: jest.fn(() => Promise.resolve([])),
        getDeputeScore: jest.fn(() => Promise.resolve({ score: null, rang: null, effectif: null, composantes: [], presideAssemblee: false })),
    },
}));
// Sections, mise en page et en-tête remplacés : c'est la gestion des erreurs de la fiche qui est testée ici.
jest.mock("@/app/(ui)/(views)/(db)/deputes/[uid]/config", () => ({ DEPUTE_ONGLETS: [], DEPUTE_SECTIONS: [] }));
jest.mock("@/app/(ui)/section-engine/runtime/section-block-loader", () => ({
    SectionBlockLoader: () => null,
}));
jest.mock("@/app/(ui)/components/deputes/depute-arena-roof", () => ({
    DeputeArenaRoof: ({ identity }: { identity: { nom: string } }) => <h1>{identity.nom}</h1>,
}));

import DeputePageClient from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-page-client";
import { NotificationProvider } from "@/app/(ui)/component-library/molecules/notification/notification-lib";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";

const getDeputeIdentity = deputesGateway.getDeputeIdentity as jest.Mock;
const getDeputeLegislatures = deputesGateway.getDeputeLegislatures as jest.Mock;
const getDeputeScore = deputesGateway.getDeputeScore as jest.Mock;

const renderPage = () => render(<NotificationProvider><DeputePageClient uid="PA1" /></NotificationProvider>);

describe("DeputePageClient — erreurs de chargement (#122)", () => {
    beforeEach(() => jest.clearAllMocks());

    it("en-tête en échec : erreur avec « Réessayer », puis l'en-tête", async () => {
        getDeputeLegislatures.mockResolvedValue([16, 17]);
        getDeputeIdentity.mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce({ nom: "Marie Dupont" });

        renderPage();

        expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger les informations du député");
        fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

        expect(await screen.findByRole("heading", { name: "Marie Dupont" })).toBeInTheDocument();
        expect(getDeputeIdentity).toHaveBeenCalledWith("PA1", 17);
    });

    it("grise les législatures où le député n'a pas siégé", async () => {
        getDeputeIdentity.mockResolvedValue({ nom: "Marie Dupont" });
        getDeputeLegislatures.mockResolvedValue([17]);

        renderPage();

        await waitFor(() => expect(mockSetUnavailable).toHaveBeenCalledWith(new Set([16])));
    });

    it("vérification des législatures en échec : avertissement non bloquant", async () => {
        getDeputeIdentity.mockResolvedValue({ nom: "Marie Dupont" });
        getDeputeLegislatures.mockRejectedValue(new Error("500"));

        renderPage();

        expect(await screen.findByText("Les législatures où ce député a siégé n'ont pas pu être vérifiées.")).toBeInTheDocument();
        expect(await screen.findByRole("heading", { name: "Marie Dupont" })).toBeInTheDocument();
    });
});

describe("DeputePageClient — identité lue côté serveur", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        getDeputeLegislatures.mockResolvedValue([16, 17]);
    });

    const renderWith = (initialIdentity: { nom: string; legislature: number }) =>
        render(
            <NotificationProvider>
                <DeputePageClient uid="PA1" initialIdentity={initialIdentity as never} />
            </NotificationProvider>
        );

    it("affiche l'identité serveur sans la redemander quand elle correspond à la législature choisie", async () => {
        renderWith({ nom: "Marie Dupont", legislature: 17 });

        expect(screen.getByRole("heading", { name: "Marie Dupont" })).toBeInTheDocument();
        await waitFor(() => expect(getDeputeScore).toHaveBeenCalled());
        expect(getDeputeIdentity).not.toHaveBeenCalled();
    });

    it("recharge l'identité quand la législature choisie diffère de celle du serveur", async () => {
        getDeputeIdentity.mockResolvedValue({ nom: "Marie Dupont (17e)", legislature: 17 });

        renderWith({ nom: "Marie Dupont", legislature: 16 });

        expect(await screen.findByRole("heading", { name: "Marie Dupont (17e)" })).toBeInTheDocument();
        expect(getDeputeIdentity).toHaveBeenCalledWith("PA1", 17);
    });
});

describe("DeputePageClient — score", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        getDeputeIdentity.mockResolvedValue({ nom: "Marie Dupont" });
        getDeputeLegislatures.mockResolvedValue([17]);
    });

    it("sans score faute de données : « Pas assez de données » et le lien vers le classement", async () => {
        renderPage();

        expect(await screen.findByText("Pas assez de données")).toBeInTheDocument();
        expect(screen.getByText("Voir le classement")).toBeInTheDocument();
    });

    it("présidence de l'Assemblée : message dédié, sans classement ni détail", async () => {
        getDeputeScore.mockResolvedValueOnce({ score: null, rang: null, effectif: null, composantes: [], presideAssemblee: true });

        renderPage();

        expect(await screen.findByText("Pas de score")).toBeInTheDocument();
        expect(screen.getByText(/^Préside l'Assemblée/)).toBeInTheDocument();
        expect(screen.queryByText("Voir le classement")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Voir le détail du score" })).not.toBeInTheDocument();
    });
});