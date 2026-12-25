import { isErr } from "@/app/_shared/result-pattern/result";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { getQuestionsUseCase } from "@/app/domains/questions/use-cases/get-questions.use-case";

const depute = (nom: string, questionsParMois: number) =>
    ({ uid: nom, prenom: "P", nom, groupe_code: "SOC", nb_questions: questionsParMois * 10, questions_par_mois: questionsParMois });

const groupe = (groupe_code: string, nb_qe: number, nb_qe_repondues: number) => ({
    groupe_code, nb_auteurs: 1, nb_questions: nb_qe, nb_qg: 0, nb_qosd: 0, nb_qe, nb_repondues: nb_qe_repondues, nb_qe_repondues,
    nb_mots_questions_ecrites: 100, nb_mots_reponses_ecrites: 50,
});

const repository =(over: Partial<IQuestionsRepository> = {}): IQuestionsRepository => ({
    getTotal: jest.fn().mockResolvedValue({ nb_questions: 6, nb_qg: 2, nb_qosd: 1, nb_qe: 3, nb_auteurs: 2 }),
    getThemes: jest.fn().mockResolvedValue([{ theme: "agriculture", nb_questions: 1, rang: 2 }, { theme: "santé", nb_questions: 3, rang: 1 }]),
    getDeputes: jest.fn().mockResolvedValue([depute("Zed", 0), depute("Martin", 4), depute("Abel", 0)]),
    getDeputeTotal: jest.fn(),
    getDeputeThemes: jest.fn(),
    getDeputeQuestionsParMois: jest.fn(),
    getGroupes: jest.fn().mockResolvedValue([groupe("SOC", 2, 1), groupe("RN", 4, 0)]),
    ...over,
});

describe("getQuestionsUseCase", () => {
    it("trie les thèmes par rang et les députés du plus au moins de questions, ex æquo par nom", async () => {
        const result = await getQuestionsUseCase(repository(), 17);
        if (isErr(result)) throw new Error(result.error);
        const { data } = result;

        expect(data.total).toEqual({ questions: 6, qg: 2, qosd: 1, qe: 3, auteurs: 2 });
        expect(data.themes.map((t) => t.theme)).toEqual(["santé", "agriculture"]);
        expect(data.deputes.map((d) => d.nom)).toEqual(["Martin", "Abel", "Zed"]);
        expect(data.groupes.map((g) => [g.groupeCode, g.tauxReponseEcrites])).toEqual([["RN", 0], ["SOC", 50]]);
    });

    it("législature sans question : total null", async () => {
        const result = await getQuestionsUseCase(repository({ getTotal: jest.fn().mockResolvedValue(null) }), 15);

        expect(result).toMatchObject({ data: { total: null } });
    });

    it("panne du repository : DB_ERROR", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        const result = await getQuestionsUseCase(repository({ getTotal: jest.fn().mockRejectedValue(new Error("x")) }), 17);

        expect(result).toMatchObject({ error: "DB_ERROR" });
    });
});
