import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

jest.mock("@/app/(ui)/gateways/legislatures/legislatures.gateway", () => ({
    legislaturesGateway: { getCurrent: jest.fn(), getAll: jest.fn() },
}));

const mockSearch = jest.fn(() => new URLSearchParams());
jest.mock("next/navigation", () => ({ useSearchParams: () => mockSearch() }));

import { LegislatureProvider, useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { NotificationProvider } from "@/app/(ui)/component-library/molecules/notification/notification-lib";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";

const getCurrent = legislaturesGateway.getCurrent as jest.Mock;
const getAll = legislaturesGateway.getAll as jest.Mock;
const L16 = { id: 16, number: 16, startDate: "2022-06-22", endDate: "2024-06-09" };
const L17 = { id: 17, number: 17, startDate: "2024-07-18", endDate: null };

function Current() {
    const { legislature, error } = useLegislature();
    return <p>{error ? "erreur" : legislature ? `législature ${legislature.number}` : "chargement"}</p>;
}

function Page() {
    const { setLegislature, setUnavailableLegislatureNumbers } = useLegislature();
    return (
        <>
            <button onClick={() => setLegislature(L17)}>choisir la 17e</button>
            <button onClick={() => setUnavailableLegislatureNumbers(new Set([17]))}>pas de 17e</button>
            <Current />
        </>
    );
}

describe("LegislatureProvider — législature affichée", () => {
    const renderPage = () => render(<NotificationProvider><LegislatureProvider><Page /></LegislatureProvider></NotificationProvider>);

    beforeEach(() => {
        getCurrent.mockResolvedValue(L17);
        getAll.mockResolvedValue([L16, L17]);
    });

    afterEach(() => {
        mockSearch.mockImplementation(() => new URLSearchParams());
        window.history.replaceState(null, "", "/");
    });

    it("suit celle de l'adresse, jusqu'à ce que l'utilisateur en choisisse une", async () => {
        window.history.replaceState(null, "", "/groupes/EPR?legislature=16#presence");
        mockSearch.mockImplementation(() => new URLSearchParams(window.location.search));
        renderPage();
        expect(await screen.findByText("législature 16")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "choisir la 17e" }));

        expect(screen.getByText("législature 17")).toBeInTheDocument();
        expect(window.location.search + window.location.hash).toBe("#presence");
    });

    it("ignore une législature inconnue", async () => {
        mockSearch.mockImplementation(() => new URLSearchParams("legislature=99"));
        renderPage();
        expect(await screen.findByText("législature 17")).toBeInTheDocument();
    });

    it("prend la plus récente possible quand la page n'a rien pour la sienne", async () => {
        renderPage();
        await screen.findByText("législature 17");
        fireEvent.click(screen.getByRole("button", { name: "pas de 17e" }));
        expect(screen.getByText("législature 16")).toBeInTheDocument();
    });
});

const renderProvider = () =>
    render(<NotificationProvider><LegislatureProvider><Current /></LegislatureProvider></NotificationProvider>);

describe("LegislatureProvider — échec du chargement (#122)", () => {
    beforeEach(() => jest.clearAllMocks());

    it("charge la législature courante", async () => {
        getCurrent.mockResolvedValue(L17);
        getAll.mockResolvedValue([L17]);

        renderProvider();

        expect(await screen.findByText("législature 17")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("signale l'échec par une notification, et « Réessayer » recharge", async () => {
        getCurrent.mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce(L17);
        getAll.mockResolvedValue([L17]);

        renderProvider();

        expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger les législatures");
        expect(screen.getByText("erreur")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

        expect(await screen.findByText("législature 17")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
        expect(getCurrent).toHaveBeenCalledTimes(2);
    });
});
