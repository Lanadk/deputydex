import { IQuestionsListeRepository } from "@/app/domains/questions/repositories/IQuestionsListeRepository";
import { getDeputeQuestionsListeUseCase, getQuestionTexteUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { parseQuestionsListeFilters } from "@/app/domains/questions/filters/questions-liste.filters";

const repository = (over: Partial<IQuestionsListeRepository> = {}): IQuestionsListeRepository => ({
    getQuestionsPage: jest.fn(),
    getDeputeQuestionsListe: jest.fn().mockResolvedValue([]),
    getTexte: jest.fn().mockResolvedValue(null),
    getThemesParType: jest.fn().mockResolvedValue([]),
    getQuestion: jest.fn().mockResolvedValue(null),
    ...over,
});

const question = (uid: string, date: string | null) => ({
    uid, type_question: "QE" as const, numero: 1, date: date ? new Date(date) : null, rubrique: "santé",
    libelle_analyse: "Hôpital", ministere_abrege: "Santé", acteur_uid: "PA1", prenom: "A", nom: "B", photo_path: null, groupe_code: null, date_reponse: null, repondue: false,
});

describe("liste des questions", () => {
    it("range de la plus récente à la plus ancienne", async () => {
        const result = await getDeputeQuestionsListeUseCase(repository({
            getDeputeQuestionsListe: jest.fn().mockResolvedValue([question("vieille", "2025-01-01"), question("neuve", "2026-01-01")]),
        }), "PA1", 17);

        expect(result).toMatchObject({ data: [{ uid: "neuve", auteur: "A B" }, { uid: "vieille" }] });
    });

    it("rend le texte en paragraphes, sans balises", async () => {
        const result = await getQuestionTexteUseCase(repository({
            getTexte: jest.fn().mockResolvedValue({ texte_question: "<p>Un</p><p>l&#x2019;autre</p>", texte_reponse: null }),
        }), "Q1");

        expect(result).toMatchObject({ data: { question: "Un\nl’autre", reponse: null } });
    });

    it("question inconnue : NOT_FOUND", async () => {
        expect(await getQuestionTexteUseCase(repository(), "x")).toMatchObject({ error: "NOT_FOUND" });
    });

    it("ignore un type inconnu", () => {
        expect(parseQuestionsListeFilters(17, { type: "XX", page: "-1" })).toMatchObject({ type: null, page: 1 });
    });
});
