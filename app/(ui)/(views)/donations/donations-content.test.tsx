import React from "react";
import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import "@testing-library/jest-dom";

// @mui/x-charts est en ESM : le graphique est remplacé par un relevé de ses props.
type PieProps = {series: {data: {label: string; value: number}[]}[]};
let pieProps: PieProps | undefined;
jest.mock("@mui/x-charts/PieChart", () => ({
    PieChart: (props: PieProps) => {
        pieProps = props;
        return <svg data-testid="PieChart"/>;
    },
}));

const notify = jest.fn();
jest.mock("@/app/(ui)/component-library/molecules/notification/notification-lib", () => ({
    useNotifications: () => ({notify, dismiss: jest.fn()}),
}));

jest.mock("@/app/(ui)/gateways/donations/donations.gateway", () => ({
    donationsGateway: {createCheckout: jest.fn(), getTotal: jest.fn()},
}));

import {DonationsContent} from "@/app/(ui)/(views)/donations/donations-content";
import {donationsGateway} from "@/app/(ui)/gateways/donations/donations.gateway";

const createCheckout = donationsGateway.createCheckout as jest.Mock;
const getTotal = donationsGateway.getTotal as jest.Mock;
const normalizeSpaces = (text: string | null | undefined) => (text ?? "").replace(/[\u00a0\u202f]/g, " ");

const donateButton = () => screen.getByRole("button", {name: /^Donner/});

describe("DonationsContent", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        pieProps = undefined;
        getTotal.mockResolvedValue({totalEuros: 42.5});
    });

    it("réunit les frais et le don dans une seule section, avec le détail au mois et à l'année", () => {
        const {container} = render(<DonationsContent/>);

        const usage = container.querySelector("#usage") as HTMLElement;
        expect(usage.querySelector("#don")).not.toBeNull();
        const text = normalizeSpaces(usage.textContent);
        expect(text).toContain("Nom de domaine");
        expect(text).toContain("1,17 € / mois");
        expect(text).toContain("soit 14,00 € par an");
        expect(text).toContain("Hébergement");
        expect(text).toContain("7,50 € / mois");
        expect(text).toContain("Total des frais");
        expect(text).toContain("8,67 € / mois");
        expect(text).toContain("soit 104,00 € par an");
        expect(text).toContain("9 dons de 1 € ou 5 dons de 2 € par mois couvrent les frais");
    });

    it("répartit les frais mensuels dans un graphique en donut", () => {
        render(<DonationsContent/>);

        expect(screen.getByTestId("PieChart")).toBeInTheDocument();
        expect(pieProps?.series[0]?.data).toEqual([
            expect.objectContaining({label: "Nom de domaine", value: 1.17}),
            expect.objectContaining({label: "Hébergement", value: 7.5}),
        ]);
    });

    it("propose 1 €, 2 € ou un montant libre, ponctuel ou mensuel", () => {
        render(<DonationsContent/>);

        expect(screen.getByRole("radio", {name: /^1\s€$/})).toBeChecked();
        expect(screen.getByRole("radio", {name: /^2\s€$/})).toBeInTheDocument();
        expect(screen.getByRole("radio", {name: "Autre montant"})).toBeInTheDocument();
        expect(screen.getByRole("tab", {name: "Une fois"})).toHaveAttribute("aria-selected", "true");
        expect(screen.getByRole("tab", {name: "Chaque mois"})).toBeInTheDocument();
        expect(normalizeSpaces(donateButton().textContent)).toBe("Donner 1 €");
    });

    it("passe en abonnement sans engagement quand on choisit « Chaque mois »", () => {
        render(<DonationsContent portalUrl="https://portail.example/abo"/>);

        fireEvent.click(screen.getByRole("radio", {name: /^2\s€$/}));
        fireEvent.click(screen.getByRole("tab", {name: "Chaque mois"}));

        expect(normalizeSpaces(donateButton().textContent)).toBe("Donner 2 € par mois");
        expect(screen.getByText(/Abonnement sans engagement/)).toBeInTheDocument();
        expect(screen.getByRole("link", {name: "Gérer mon abonnement"})).toHaveAttribute("href", "https://portail.example/abo");
    });

    it("lit un montant libre et refuse ce qui est hors bornes", () => {
        render(<DonationsContent/>);

        fireEvent.click(screen.getByRole("radio", {name: "Autre montant"}));
        expect(donateButton()).toBeDisabled();

        const input = screen.getByPlaceholderText("Ex. 5 ou 2,50");
        fireEvent.change(input, {target: {value: "2,5"}});
        expect(donateButton()).toBeEnabled();
        expect(normalizeSpaces(donateButton().textContent)).toBe("Donner 2,50 €");

        fireEvent.change(input, {target: {value: "9999"}});
        expect(donateButton()).toBeDisabled();
        expect(screen.getByText("Saisissez un montant entre 1 € et 500 €.")).toBeInTheDocument();
    });

    it("envoie le don en centimes puis ouvre la page de paiement", async () => {
        createCheckout.mockResolvedValue({url: "https://pay.example/s"});
        const redirectTo = jest.fn();
        render(<DonationsContent redirectTo={redirectTo}/>);

        fireEvent.click(screen.getByRole("tab", {name: "Chaque mois"}));
        fireEvent.click(screen.getByRole("radio", {name: /^2\s€$/}));
        fireEvent.click(donateButton());

        await waitFor(() => expect(redirectTo).toHaveBeenCalledWith("https://pay.example/s"));
        expect(createCheckout).toHaveBeenCalledWith({frequency: "monthly", amountCents: 200});
    });

    it("prévient et réactive le bouton quand le paiement est indisponible", async () => {
        createCheckout.mockRejectedValue(new Error("500"));
        const redirectTo = jest.fn();
        render(<DonationsContent redirectTo={redirectTo}/>);

        fireEvent.click(donateButton());

        await waitFor(() => expect(notify).toHaveBeenCalledWith(expect.objectContaining({variant: "error"})));
        expect(redirectTo).not.toHaveBeenCalled();
        await waitFor(() => expect(donateButton()).toBeEnabled());
    });

    it("affiche le total reçu en dons", async () => {
        render(<DonationsContent/>);

        const field = screen.getByTestId("donations-received");
        expect(field).toHaveTextContent("Total reçu en dons");
        await waitFor(() => expect(normalizeSpaces(field.textContent)).toContain("42,50 €"));
    });

    it("indique que le total est indisponible quand il ne se charge pas", async () => {
        getTotal.mockRejectedValue(new Error("500"));
        render(<DonationsContent/>);

        await waitFor(() => expect(screen.getByTestId("donations-received")).toHaveTextContent("Indisponible pour le moment"));
    });
    it("annonce le retour de la page de paiement", () => {
        const {rerender} = render(<DonationsContent status="merci"/>);
        expect(within(screen.getByRole("status")).getByText("Merci !")).toBeInTheDocument();

        rerender(<DonationsContent status="annule"/>);
        expect(screen.getByRole("status")).toHaveTextContent("Aucun montant n’a été débité.");

        rerender(<DonationsContent/>);
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
});
