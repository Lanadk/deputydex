import { getQuestionsSuiviUseCase } from "@/app/domains/questions/use-cases/get-questions-suivi.use-case";
import { IQuestionsReponsesRepository } from "@/app/domains/questions/repositories/IQuestionsReponsesRepository";

const ministere = (nom: string, nb_questions: number) => ({
    ministere: nom, nb_questions, nb_repondues: 1, taux_reponse: 50, delai_median_jours: null,
    premiere_question: new Date("2025-01-02"), derniere_question: null,
});

const repository = (surcharges: Partial<IQuestionsReponsesRepository> = {}): IQuestionsReponsesRepository => ({
    getReponses: jest.fn().mockResolvedValue(null),
    getMinisteres: jest.fn().mockResolvedValue([]),
    ...surcharges,
});

describe("getQuestionsSuiviUseCase", () => {
    it("rend un suivi vide pour une législature sans question écrite", async () => {
        const result = await getQuestionsSuiviUseCase(repository(), 17);

        expect(result).toMatchObject({ data: { legislature: 17, reponses: null, ministeres: [] } });
    });

    it("classe les ministères par volume puis par nom", async () => {
        const result = await getQuestionsSuiviUseCase(repository({
            getMinisteres: jest.fn().mockResolvedValue([ministere("Ville", 1), ministere("Justice", 3), ministere("Armées", 1)]),
        }), 17);

        expect(result).toMatchObject({
            data: { ministeres: [{ ministere: "Justice", premiereQuestion: "2025-01-02" }, { ministere: "Armées" }, { ministere: "Ville" }] },
        });
    });

    it("signale une panne de base", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const result = await getQuestionsSuiviUseCase(repository({
            getReponses: jest.fn().mockRejectedValue(new Error("panne")),
        }), 17);

        expect(result).toMatchObject({ error: "DB_ERROR" });
    });
});
