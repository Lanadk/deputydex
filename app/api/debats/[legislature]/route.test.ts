/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/debats/repositories/prisma-debats.repository", () => ({
    prismaDebatsRepository: { getDebatsPage: jest.fn(), getDeputeDebats: jest.fn(), getParagraphes: jest.fn() },
}));
jest.mock("@/app/infrastructure/questions/repositories/prisma-questions-liste.repository", () => ({
    prismaQuestionsListeRepository: {
        getQuestionsPage: jest.fn(), getDeputeQuestionsListe: jest.fn(), getThemesParType: jest.fn(), getTexte: jest.fn(),
    },
}));
jest.mock("@/app/infrastructure/questions/repositories/prisma-questions.repository", () => ({
    prismaQuestionsRepository: {
        getTotal: jest.fn(), getThemes: jest.fn(), getDeputes: jest.fn(),
        getDeputeTotal: jest.fn(), getDeputeThemes: jest.fn(), getDeputeQuestionsParMois: jest.fn(),
    },
}));

import { GET as debats } from "@/app/api/debats/[legislature]/route";
import { GET as deputeParoles } from "@/app/api/deputes/[uid]/debats/[legislature]/[debatId]/route";
import { GET as deputeDebats } from "@/app/api/deputes/[uid]/debats/[legislature]/route";
import { GET as deputeQuestionsListe } from "@/app/api/deputes/[uid]/questions/[legislature]/liste/route";
import { GET as deputeQuestions } from "@/app/api/deputes/[uid]/questions/[legislature]/route";
import { GET as questionsListe } from "@/app/api/questions/[legislature]/liste/route";
import { GET as questions } from "@/app/api/questions/[legislature]/route";
import { GET as themes } from "@/app/api/questions/[legislature]/themes/route";
import { GET as texte } from "@/app/api/questions/texte/[uid]/route";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";

const appel = <P,>(GET: (req: Request, ctx: { params: Promise<P> }) => Promise<Response>, params: P, search = "") =>
    GET(new Request(`http://test/x${search}`), { params: Promise.resolve(params) });

describe("routes des débats et des questions", () => {
    beforeEach(() => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        (prismaDebatsRepository.getDebatsPage as jest.Mock).mockResolvedValue({ rows: [], total: 0 });
        (prismaDebatsRepository.getDeputeDebats as jest.Mock).mockResolvedValue([]);
        (prismaDebatsRepository.getParagraphes as jest.Mock).mockResolvedValue([]);
        (prismaQuestionsListeRepository.getQuestionsPage as jest.Mock).mockResolvedValue({ rows: [], total: 0 });
        (prismaQuestionsListeRepository.getDeputeQuestionsListe as jest.Mock).mockResolvedValue([]);
        (prismaQuestionsListeRepository.getThemesParType as jest.Mock).mockResolvedValue([]);
        (prismaQuestionsListeRepository.getTexte as jest.Mock).mockResolvedValue(null);
        (prismaQuestionsRepository.getTotal as jest.Mock).mockResolvedValue(null);
        (prismaQuestionsRepository.getDeputeTotal as jest.Mock).mockResolvedValue(null);
        (prismaQuestionsRepository.getThemes as jest.Mock).mockResolvedValue([]);
        (prismaQuestionsRepository.getDeputes as jest.Mock).mockResolvedValue([]);
        (prismaQuestionsRepository.getDeputeThemes as jest.Mock).mockResolvedValue([]);
    });
    afterEach(() => jest.resetAllMocks());

    it("passent les filtres reconnus au repository", async () => {
        const res = await appel(debats, { legislature: "17" }, "?mois=2026-11&groupe=SOC&depute=PA1&page=2");

        expect(res.status).toBe(200);
        expect(prismaDebatsRepository.getDebatsPage).toHaveBeenCalledWith(
            expect.objectContaining({ legislature: 17, mois: "2026-11", groupe: "SOC", depute: "PA1", page: 2 })
        );
    });

    it("répondent selon le résultat", async () => {
        const legislature = { legislature: "17" };
        const depute = { uid: "PA1", legislature: "17" };

        expect((await appel(questionsListe, legislature, "?type=QE")).status).toBe(200);
        expect((await appel(themes, legislature, "?type=QG")).status).toBe(200);
        expect((await appel(deputeDebats, depute)).status).toBe(200);
        expect((await appel(deputeQuestionsListe, depute)).status).toBe(200);
        expect((await appel(deputeParoles, { ...depute, debatId: "d1" })).status).toBe(404);
        expect((await appel(texte, { uid: "Q1" })).status).toBe(404);
        expect((await appel(questions, legislature)).status).toBeLessThan(500);
        expect((await appel(deputeQuestions, depute)).status).toBeLessThan(500);
    });

    it("400 sur un paramètre invalide", async () => {
        expect((await appel(debats, { legislature: "x" })).status).toBe(400);
        expect((await appel(questionsListe, { legislature: "x" })).status).toBe(400);
        expect((await appel(themes, { legislature: "x" })).status).toBe(400);
        expect((await appel(themes, { legislature: "17" }, "?type=ZZ")).status).toBe(400);
    });
});
