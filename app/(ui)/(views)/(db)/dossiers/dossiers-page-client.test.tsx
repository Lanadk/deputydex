import { render, screen } from "@testing-library/react";
import DossiersPageClient from "@/app/(ui)/(views)/(db)/dossiers/dossiers-page-client";
import { dossiersGateway } from "@/app/(ui)/gateways/dossiers/dossiers.gateway";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));
jest.mock("@/app/(ui)/gateways/dossiers/dossiers.gateway", () => ({ dossiersGateway: { getDossiersList: jest.fn() } }));
jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: () => ({ legislature: { number: 17 } }) }));

describe("la liste des dossiers", () => {
    beforeEach(() => {
        window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() });
        jest.mocked(dossiersGateway.getDossiersList).mockResolvedValue({
            items: [{
                uid: "D1", titre: "maintenir les pharmacies", procedure: "Proposition de loi ordinaire", derniereActivite: "2026-11-26",
                etat: { statut: "navette", libelle: "En attente au Sénat", date: null, detail: "Dernier vote : adopté par l'Assemblée le 26 novembre 2026." },
                amendements: 106, scrutins: 51, debats: 0, rapporteurs: [{ uid: "PA1", nom: "Jeanne Martin", photo: null, groupeCode: "SOC" }, { uid: "PA2", nom: "Paul Durand", photo: null, groupeCode: null }],
            }],
            total: 1, page: 1, pageSize: 20, pageCount: 1,
        });
    });
    afterEach(() => window.history.replaceState(null, "", "/"));

    it("dit où en est chaque texte et ce qu'il contient, avec les filtres de l'adresse", async () => {
        window.history.replaceState(null, "", "/dossiers?statut=adopte&type=proposition_loi&du=2026-11-01&page=2");
        render(<DossiersPageClient />);

        const card = await screen.findByRole("link", { name: /Maintenir les pharmacies/ });
        expect(card).toHaveAttribute("href", "/dossiers/D1");
        expect(card).toHaveTextContent("En attente au Sénat. Dernier vote : adopté par l'Assemblée le 26 novembre 2026.");
        expect(card).toHaveTextContent("106 amendements · 51 scrutins");
        expect(card).toHaveTextContent("Rapporteurs");
        expect(card).toHaveTextContent("Jeanne Martin");
        expect(card).toHaveTextContent("Paul Durand");
        expect(card).not.toHaveTextContent("Voir le dossier");
        expect(card).not.toHaveTextContent("débat");
        expect(dossiersGateway.getDossiersList).toHaveBeenCalledWith(17, { q: "", statut: "adopte", type: "proposition_loi", du: "2026-11-01", au: "", page: 2 });
    });
});
