/**
 * @jest-environment node
 */

jest.mock("@/app/domains/questions/use-cases/get-questions.use-case", () => ({ getQuestionsUseCase: jest.fn() }));
jest.mock("@/app/domains/questions/use-cases/get-depute-questions.use-case", () => ({ getDeputeQuestionsUseCase: jest.fn() }));
jest.mock("@/app/infrastructure/questions/repositories/prisma-questions.repository", () => ({ prismaQuestionsRepository: {} }));

import { QUESTIONS_DEPUTE_STAT_HANDLERS, QUESTIONS_STAT_HANDLERS } from "@/app/api/statistics/_handlers/questions.handlers";
import { getDeputeQuestionsUseCase } from "@/app/domains/questions/use-cases/get-depute-questions.use-case";
import { getQuestionsUseCase } from "@/app/domains/questions/use-cases/get-questions.use-case";

const depute = (nom: string, questions: number) => ({ prenom: "A", nom, groupeCode: "SOC", questions, questionsParMois: questions / 2 });
const THEMES = [{ theme: "logement", questions: 2 }];

describe("statistiques des questions", () => {
    beforeEach(() => {
        (getQuestionsUseCase as jest.Mock).mockResolvedValue({
            success: true, ok: true,
            data: { total: { qe: 1, qg: 2, qosd: 3 }, themes: THEMES, deputes: [depute("Un", 4), depute("Deux", 0)] },
        });
        (getDeputeQuestionsUseCase as jest.Mock).mockResolvedValue({ success: true, ok: true, data: { qe: 1, qg: 0, qosd: 0, themes: THEMES } });
    });
    afterEach(() => jest.resetAllMocks());

    it("exigent une législature", async () => {
        expect(await QUESTIONS_STAT_HANDLERS["questions-types"]!({ filters: {} } as never)).toMatchObject({ error: "INVALID_INPUT" });
    });

    it.each(Object.keys(QUESTIONS_STAT_HANDLERS))("%s rend une répartition", async (id) => {
        const result = await QUESTIONS_STAT_HANDLERS[id]!({ filters: { legislature: "17" } } as never);

        expect(result).toMatchObject({ data: { shape: "distribution" } });
    });

    it("compte à part les députés sans question", async () => {
        const result = await QUESTIONS_STAT_HANDLERS["questions-deputes-moins"]!({ filters: { legislature: "17" } } as never);

        expect(result).toMatchObject({ data: { items: [{ label: "A Un (SOC)", value: 2 }], note: expect.stringContaining(": 1.") } });
    });

    it.each(Object.keys(QUESTIONS_DEPUTE_STAT_HANDLERS))("%s rend la répartition d'un député", async (id) => {
        const result = await QUESTIONS_DEPUTE_STAT_HANDLERS[id]!({ entityId: "PA1", filters: { legislature: "17" } } as never);

        expect(result).toBeDefined();
    });
});
