import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import MethodologieClient from "@/app/(ui)/(views)/methodologie/methodologie-client";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";

jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: () => ({ legislature: { number: 17 } }) }));
jest.mock("@/app/(ui)/gateways/deputes/deputes.gateway", () => ({
    deputesGateway: { getDeputesList: jest.fn(), getDeputePresenceBilan: jest.fn(), getDeputeScore: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/datasets/datasets.gateway", () => ({ datasetsGateway: { getLastUpdate: jest.fn() } }));
jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({ remunerationGateway: { getDeputeRemuneration: jest.fn() } }));

const getDeputesList = deputesGateway.getDeputesList as jest.Mock;
const getBilan = deputesGateway.getDeputePresenceBilan as jest.Mock;
const getScore = deputesGateway.getDeputeScore as jest.Mock;
const getLastUpdate = datasetsGateway.getLastUpdate as jest.Mock;
const getRemuneration = remunerationGateway.getDeputeRemuneration as jest.Mock;

async function choisirDepute() {
    fireEvent.click(screen.getByRole("button", { name: "Voir un vrai cas" }));
    await screen.findByRole("option", { name: /Martin Camille/ });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "PA1" } });
}

const ouvrir = (ancre: string) => globalThis.history.replaceState(null, "", `/#${ancre}`);

describe("MethodologieClient", () => {
    beforeEach(() => {
        ouvrir("");
        getDeputesList.mockResolvedValue([{ uid: "PA1", prenom: "Camille", nom: "Martin", groupeCode: "EPR" }]);
        getLastUpdate.mockResolvedValue("2026-12-20T10:00:00Z");
    });
    afterEach(() => jest.resetAllMocks());

    it("redonne le calcul de présence d'un député, avec une phrase datée", async () => {
        getBilan.mockResolvedValue({ joursAttendus: 98, joursPresents: 53, taux: 54.1 });
        render(<MethodologieClient />);

        await choisirDepute();

        expect(await screen.findByText(/53 jours sur 98/)).toHaveTextContent("données au 20/12/2026");
        expect(getBilan).toHaveBeenCalledWith("PA1", 17);
    });

    it("signale un député sans présence mesurée", async () => {
        getBilan.mockResolvedValue(null);
        render(<MethodologieClient />);

        await choisirDepute();

        expect(await screen.findByText(/Aucun jour attendu mesuré/)).toBeInTheDocument();
    });

    it("détaille les thèmes du score", async () => {
        ouvrir("score");
        getScore.mockResolvedValue({
            score: 68, rang: 186, effectif: 577, presideAssemblee: false,
            composantes: [
                { id: "questions", label: "Questions", poids: 10, score: 40 },
                { id: "rapports", label: "Rapports", poids: 10, score: null },
            ],
        });
        render(<MethodologieClient />);

        await choisirDepute();

        expect(await screen.findByText("écarté")).toBeInTheDocument();
        expect(screen.getByText(/devance 68 % des députés classés/)).toBeInTheDocument();
    });

    it("détaille les sessions de rémunération", async () => {
        ouvrir("remuneration");
        getRemuneration.mockResolvedValue({
            brutMensuelMoyen: 7600,
            cumul: { retenues: 509 },
            sessions: [
                { session: "2024-2025", enCours: false, scrutinsSolennels: 20, nonVotesStatutaires: 2, participations: 10, palier: "tiers" },
                { session: "2025-2026", enCours: true, scrutinsSolennels: 4, nonVotesStatutaires: 0, participations: 4, palier: "aucune" },
            ],
        });
        render(<MethodologieClient />);

        await choisirDepute();

        expect(await screen.findByText("1/3 de l'indemnité de fonction")).toBeInTheDocument();
        expect(screen.getByText("Session en cours")).toBeInTheDocument();
    });

    it("affiche une erreur avec nouvel essai si la liste ne se charge pas", async () => {
        getDeputesList.mockRejectedValue(new Error("réseau"));
        render(<MethodologieClient />);
        fireEvent.click(screen.getByRole("button", { name: "Voir un vrai cas" }));

        expect(await screen.findByRole("button", { name: "Réessayer" })).toBeInTheDocument();
    });

    const sujetOuvert = () => screen.getAllByRole("link").find((l) => l.getAttribute("aria-current") === "true");

    it("propose un sujet par thème, le premier ouvert à sa première étape", () => {
        render(<MethodologieClient />);
        expect(sujetOuvert()).toHaveTextContent(METHODOLOGIE_THEMES[0].title);
        expect(screen.getByText(METHODOLOGIE_THEMES[0].enBref)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Comprendre l'idée" })).toHaveAttribute("aria-current", "step");
    });

    it("guide d'étape en étape jusqu'au quiz, puis donne le résultat", () => {
        render(<MethodologieClient />);
        const phrases = METHODOLOGIE_THEMES[0].phrases;

        fireEvent.click(screen.getByRole("button", { name: "Essayer la règle →" }));
        fireEvent.click(screen.getByRole("button", { name: "Voir un vrai cas →" }));
        fireEvent.click(screen.getByRole("button", { name: "Tester ma lecture →" }));
        phrases.forEach((_, i) => {
            fireEvent.click(screen.getByRole("button", { name: "C'est trompeur" }));
            fireEvent.click(screen.getByRole("button", { name: i + 1 < phrases.length ? "Question suivante" : "Voir mon résultat" }));
        });

        expect(screen.getByText(`2 sur ${phrases.length}`)).toBeInTheDocument();
    });

    it("n'affiche que les fiches du thème sélectionné", async () => {
        render(<MethodologieClient />);
        const [premier, second] = METHODOLOGIE_THEMES;
        expect(screen.getByText(premier.fiches[0]!.title)).toBeInTheDocument();
        const ficheDuSecond = second!.fiches[0]!.title;
        expect(screen.queryByText(ficheDuSecond)).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("link", { name: new RegExp(`^${second!.title}`) }));

        expect(await screen.findByText(ficheDuSecond)).toBeInTheDocument();
        expect(screen.queryByText(premier.fiches[0]!.title)).not.toBeInTheDocument();
        expect(globalThis.location.hash).toBe(`#${second!.id}`);
    });

    it("ouvre le thème désigné par l'ancre de l'adresse", () => {
        const cible = METHODOLOGIE_THEMES[2]!;
        ouvrir(`${cible.id}/retenue`);

        render(<MethodologieClient />);

        expect(sujetOuvert()).toHaveTextContent(cible.title);
        expect(screen.getByRole("button", { name: /retenue sur l'indemnité/ })).toHaveAttribute("aria-expanded", "true");
    });
});
