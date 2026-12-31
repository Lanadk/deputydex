import { render, screen } from "@testing-library/react";
import QuestionPage, { generateMetadata as metadataQuestion } from "@/app/(ui)/(views)/(db)/debats/question/[uid]/page";
import DebatPage, { generateMetadata as metadataDebat } from "@/app/(ui)/(views)/(db)/debats/seance/[legislature]/[debatId]/page";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";

jest.mock("@/app/(ui)/gateways/debats/debats.gateway", () => ({
    debatsGateway: { findDebat: jest.fn(), findPrisesDeParoleSeance: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/questions/questions.gateway", () => ({ questionsGateway: { findQuestion: jest.fn() } }));
jest.mock("next/navigation", () => ({ notFound: () => { throw new Error("NOT_FOUND"); } }));
// `cache` de React n'existe que côté serveur.
jest.mock("react", () => ({ ...jest.requireActual<typeof import("react")>("react"), cache: <T,>(fn: T) => fn }));

const findDebat = debatsGateway.findDebat as jest.Mock;
const findParole = debatsGateway.findPrisesDeParoleSeance as jest.Mock;
const getQuestion = questionsGateway.findQuestion as jest.Mock;

const parole = (id: string, texte: string) => ({
    id, texte, acteurUid: "PA1", orateur: "Jean Dupont", photo: null, groupeCode: "SOC", gouvernement: false, rubrique: null,
});
const QUESTION = {
    uid: "Q1", type: "QE", numero: 12, date: "2026-10-01", rubrique: "logement", sujet: "Loyers", ministere: "Logement",
    auteurUid: "PA1", auteur: "Jean Dupont", auteurPhoto: null, groupeCode: "SOC", dateReponse: "2026-11-01", repondue: true,
    echange: [parole("1", "Que faire ?"), parole("2", "Agir.")],
};

beforeAll(() => {
    window.matchMedia ??= (query: string) => ({
        matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});
beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    findParole.mockResolvedValue(null);
});
afterEach(() => jest.resetAllMocks());

describe("page d'une question", () => {
    const params = Promise.resolve({ uid: "Q1" });

    it("montre la question, ses faits et la réponse", async () => {
        getQuestion.mockResolvedValue(QUESTION);
        render(await QuestionPage({ params }));

        expect(screen.getByRole("heading", { name: "Loyers" })).toBeInTheDocument();
        expect(screen.getByText("Que faire ?")).toBeInTheDocument();
        expect(screen.getByText("Agir.")).toBeInTheDocument();
        expect(await metadataQuestion({ params })).toHaveProperty("title");
    });

    it("signale un texte absent", async () => {
        getQuestion.mockResolvedValue({ ...QUESTION, echange: [], dateReponse: null, repondue: false });
        render(await QuestionPage({ params }));

        expect(screen.getByText("Le texte de cette question n'est pas disponible.")).toBeInTheDocument();
        expect(screen.getByText("Pas encore de réponse")).toBeInTheDocument();
    });

    it("404 si elle n'existe pas, message d'erreur si la lecture échoue", async () => {
        getQuestion.mockResolvedValue(null);
        await expect(QuestionPage({ params })).rejects.toThrow("NOT_FOUND");
        expect(await metadataQuestion({ params })).toEqual({});

        getQuestion.mockRejectedValue(new Error("panne"));
        render(await QuestionPage({ params }));
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });
});

describe("page d'un débat", () => {
    const params = Promise.resolve({ legislature: "17", debatId: "d1" });
    const DEBAT = {
        id: "d1", jour: "2026-12-02", titre: "Budget", paragraphes: 1, orateurs: 1, principauxOrateurs: [], dossiers: [{ uid: "D1", titre: "budget 2026" }], paroles: [parole("1", "Bonjour.")],
    };

    it("montre le débat et ses prises de parole", async () => {
        findDebat.mockResolvedValue(DEBAT);
        render(await DebatPage({ params }));

        expect(screen.getByRole("heading", { name: "Budget" })).toBeInTheDocument();
        expect(screen.getByText("Bonjour.")).toBeInTheDocument();
        expect(await metadataDebat({ params })).toHaveProperty("title");
    });

    it("répartit la parole du débat ou de la séance", async () => {
        findDebat.mockResolvedValue(DEBAT);
        const mesures = { prisesDeParole: 3, mots: 200, camp: "gouvernement" };
        const stats = { camps: [{ orateurs: 1, ...mesures }], orateurs: [{ key: "PA9", acteurUid: "PA9", nom: "Anne Martin", ...mesures }] };
        findParole.mockResolvedValue({ debat: stats, seance: stats });
        render(await DebatPage({ params }));

        expect(screen.getByRole("tab", { name: "Toute la séance" })).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Prises de parole" })).toBeInTheDocument();
    });

    it("404 si inconnu ou législature invalide, message d'erreur si la lecture échoue", async () => {
        findDebat.mockResolvedValue(null);
        await expect(DebatPage({ params })).rejects.toThrow("NOT_FOUND");
        expect(await metadataDebat({ params })).toEqual({});
        await expect(DebatPage({ params: Promise.resolve({ legislature: "x", debatId: "d1" }) })).rejects.toThrow("NOT_FOUND");

        findDebat.mockRejectedValue(new Error("panne"));
        render(await DebatPage({ params }));
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });
});
