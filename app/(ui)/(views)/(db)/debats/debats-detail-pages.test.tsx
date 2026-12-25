import { render, screen } from "@testing-library/react";
import QuestionPage, { generateMetadata as metadataQuestion } from "@/app/(ui)/(views)/(db)/debats/question/[uid]/page";
import DebatPage, { generateMetadata as metadataDebat } from "@/app/(ui)/(views)/(db)/debats/seance/[legislature]/[debatId]/page";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

jest.mock("@/app/infrastructure/debats/repositories/prisma-debats.repository", () => ({
    prismaDebatsRepository: {
        getDebat: jest.fn(), getParagraphes: jest.fn(), getPrisesDeParoleCamps: jest.fn(), getPrisesDeParoleOrateurs: jest.fn(),
    },
}));
jest.mock("@/app/infrastructure/questions/repositories/prisma-questions-liste.repository", () => ({
    prismaQuestionsListeRepository: { getQuestion: jest.fn() },
}));
jest.mock("next/navigation", () => ({ notFound: () => { throw new Error("NOT_FOUND"); } }));
// `cache` de React n'existe que côté serveur.
jest.mock("react", () => ({ ...jest.requireActual<typeof import("react")>("react"), cache: <T,>(fn: T) => fn }));

const getDebat = prismaDebatsRepository.getDebat as jest.Mock;
const getParagraphes = prismaDebatsRepository.getParagraphes as jest.Mock;
const getCamps = prismaDebatsRepository.getPrisesDeParoleCamps as jest.Mock;
const getOrateurs = prismaDebatsRepository.getPrisesDeParoleOrateurs as jest.Mock;
const getQuestion = prismaQuestionsListeRepository.getQuestion as jest.Mock;

const QUESTION = {
    uid: "Q1", type_question: "QE", numero: 12, date: new Date("2026-10-01"), rubrique: "logement",
    libelle_analyse: "Loyers", ministere_abrege: "Logement", acteur_uid: "PA1", prenom: "Jean", nom: "Dupont",
    photo_path: null, groupe_code: "SOC", date_reponse: new Date("2026-11-01"), repondue: true,
    texte_question: "<p>Que faire ?</p>", texte_reponse: "<p>Agir.</p>",
};

beforeAll(() => {
    window.matchMedia ??= (query: string) => ({
        matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});
beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    getCamps.mockResolvedValue([]);
    getOrateurs.mockResolvedValue([]);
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
        getQuestion.mockResolvedValue({ ...QUESTION, texte_question: null, texte_reponse: null, date_reponse: null, repondue: false });
        render(await QuestionPage({ params }));

        expect(screen.getByText("Le texte de cette question n'est pas disponible.")).toBeInTheDocument();
        expect(screen.getByText("Pas encore de réponse")).toBeInTheDocument();
    });

    it("404 si elle n'existe pas, message d'erreur si la base échoue", async () => {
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
    const DEBAT = { debat_id: "d1", jour: new Date("2026-12-02"), titre: "Budget", prises_de_parole: 1, orateurs: 1, principaux_orateurs: null };
    const PARAGRAPHE = {
        id: "1", acteur_uid: "PA1", orateurs_libelle: "M. Jean Dupont", qualite: null,
        photo_path: null, groupe_code: "SOC", rubrique: null, texte: "Bonjour.",
    };

    it("montre le débat et ses prises de parole", async () => {
        getDebat.mockResolvedValue(DEBAT);
        getParagraphes.mockResolvedValue([PARAGRAPHE]);
        render(await DebatPage({ params }));

        expect(screen.getByRole("heading", { name: "Budget" })).toBeInTheDocument();
        expect(screen.getByText("Bonjour.")).toBeInTheDocument();
        expect(await metadataDebat({ params })).toHaveProperty("title");
    });

    it("répartit la parole du débat ou de la séance", async () => {
        const mesures = { nb_prises_de_parole: 3, nb_mots: 200, nb_mots_chronometres: 180, temps_de_parole_secondes: 90 };
        getDebat.mockResolvedValue(DEBAT);
        getParagraphes.mockResolvedValue([PARAGRAPHE]);
        getCamps.mockResolvedValue([{ camp: "gouvernement", nb_orateurs: 1, ...mesures }]);
        getOrateurs.mockResolvedValue([{ orateur_key: "PA9", acteur_uid: "PA9", orateur_nom: "Anne Martin", camp: "gouvernement", ...mesures }]);
        render(await DebatPage({ params }));

        expect(screen.getByRole("tab", { name: "Toute la séance" })).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Temps de parole" })).toBeInTheDocument();
        expect(screen.getByText(/sur 90 % des mots/)).toBeInTheDocument();
        expect(screen.getByText("Anne Martin")).toBeInTheDocument();
    });

    it("404 si inconnu ou législature invalide, message d'erreur si la base échoue", async () => {
        getDebat.mockResolvedValue(null);
        await expect(DebatPage({ params })).rejects.toThrow("NOT_FOUND");
        expect(await metadataDebat({ params })).toEqual({});
        await expect(DebatPage({ params: Promise.resolve({ legislature: "x", debatId: "d1" }) })).rejects.toThrow("NOT_FOUND");

        getDebat.mockRejectedValue(new Error("panne"));
        render(await DebatPage({ params }));
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });
});
