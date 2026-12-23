import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { getDeputeQuestionsUseCase } from "@/app/domains/questions/use-cases/get-depute-questions.use-case";

const repository = (over: Partial<IQuestionsRepository> = {}): IQuestionsRepository => ({
    getTotal: jest.fn(),
    getThemes: jest.fn(),
    getDeputes: jest.fn(),
    getDeputeTotal: jest.fn().mockResolvedValue(null),
    getDeputeThemes: jest.fn().mockResolvedValue([]),
    getDeputeRang: jest.fn().mockResolvedValue(null),
    ...over,
});

describe("getDeputeQuestionsUseCase", () => {
    it("député sans question ni classement : compteurs à zéro", async () => {
        const result = await getDeputeQuestionsUseCase(repository(), "PA1", 17);

        expect(result).toMatchObject({ data: { questions: 0, qg: 0, qosd: 0, qe: 0, themes: [], classement: null } });
    });

    it("volumes, thèmes par rang et classement", async () => {
        const result = await getDeputeQuestionsUseCase(repository({
            getDeputeTotal: jest.fn().mockResolvedValue({ nb_questions: 3, nb_qg: 1, nb_qosd: 0, nb_qe: 2 }),
            getDeputeThemes: jest.fn().mockResolvedValue([{ theme: "b", nb_questions: 1, rang: 2 }, { theme: "a", nb_questions: 2, rang: 1 }]),
            getDeputeRang: jest.fn().mockResolvedValue({ rang: 4, effectif: 649, questions_par_mois: 2.5 }),
        }), "PA1", 17);

        expect(result).toMatchObject({
            data: { questions: 3, themes: [{ theme: "a" }, { theme: "b" }], classement: { rang: 4, effectif: 649, questionsParMois: 2.5 } },
        });
    });

    it("panne du repository : DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        const result = await getDeputeQuestionsUseCase(repository({ getDeputeTotal: jest.fn().mockRejectedValue(new Error("x")) }), "PA1", 17);

        expect(result).toMatchObject({ error: "DB_ERROR" });
    });
});
