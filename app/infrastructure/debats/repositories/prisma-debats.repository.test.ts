/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: { $queryRaw: jest.fn() } }));

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";
import { prismaQuestionsRepository } from "@/app/infrastructure/questions/repositories/prisma-questions.repository";

const queryRaw = prisma.$queryRaw as unknown as jest.Mock;
const FILTRES = { legislature: 17, recherche: "", genre: null, mois: null, groupe: null, depute: null, page: 1 };
const FILTRES_QUESTIONS = { legislature: 17, type: null, recherche: "", theme: null, groupe: null, reponse: null, page: 1 };

/** Toutes les valeurs passées en paramètres, fragments imbriqués compris. */
const parametres = (appel: unknown[]): unknown[] => appel.slice(1).flatMap((valeur) =>
    valeur && typeof valeur === "object" && "values" in valeur ? (valeur as { values: unknown[] }).values : [valeur]);

const LECTURES: [string, () => Promise<unknown>][] = [
    ["getDebatsPage", () => prismaDebatsRepository.getDebatsPage(FILTRES)],
    ["getDebat", () => prismaDebatsRepository.getDebat(17, "d")],
    ["getParagraphes", () => prismaDebatsRepository.getParagraphes(17, "d")],
    ["getDeputeDebats", () => prismaDebatsRepository.getDeputeDebats("PA1", 17)],
    ["getQuestionsPage", () => prismaQuestionsListeRepository.getQuestionsPage(FILTRES_QUESTIONS)],
    ["getDeputeQuestionsListe", () => prismaQuestionsListeRepository.getDeputeQuestionsListe("PA1", 17)],
    ["getThemesParType", () => prismaQuestionsListeRepository.getThemesParType(17, "QG")],
    ["getQuestion", () => prismaQuestionsListeRepository.getQuestion("Q1")],
    ["getTexte", () => prismaQuestionsListeRepository.getTexte("Q1")],
    ["getTotal", () => prismaQuestionsRepository.getTotal(17)],
    ["getThemes", () => prismaQuestionsRepository.getThemes(17)],
    ["getDeputes", () => prismaQuestionsRepository.getDeputes(17)],
    ["getDeputeTotal", () => prismaQuestionsRepository.getDeputeTotal("PA1", 17)],
    ["getDeputeThemes", () => prismaQuestionsRepository.getDeputeThemes("PA1", 17)],
    ["getDeputeQuestionsParMois", () => prismaQuestionsRepository.getDeputeQuestionsParMois("PA1", 17)],
];

describe("repositories des débats et des questions", () => {
    afterEach(() => jest.resetAllMocks());

    it.each(LECTURES)("%s lit la base et garde la cause d'un échec", async (_nom, lire) => {
        queryRaw.mockResolvedValue([]);
        await expect(lire()).resolves.toBeDefined();

        const cause = new Error("connexion refusée");
        queryRaw.mockRejectedValue(cause);
        await expect(lire()).rejects.toMatchObject({ cause });
    });

    it("passe les filtres des débats en paramètres", async () => {
        queryRaw.mockResolvedValue([{ total: 3 }]);

        const page = await prismaDebatsRepository.getDebatsPage({
            ...FILTRES, recherche: "budget", genre: "questions", mois: "2026-11", groupe: "SOC", depute: "PA1", page: 2,
        });

        expect(page.total).toBe(3);
        const comptage = queryRaw.mock.calls[1]!;
        expect(parametres(comptage)).toEqual(expect.arrayContaining([17, "%budget%", "Questions%", "2026-11", "PA1", "SOC"]));
    });

    it("filtre les questions, textes comme séances de questions exclus", async () => {
        queryRaw.mockResolvedValue([{ total: 1 }]);

        await prismaDebatsRepository.getDebatsPage({ ...FILTRES, genre: "textes" });
        await prismaQuestionsListeRepository.getQuestionsPage({
            ...FILTRES_QUESTIONS, type: "QE", recherche: "loyer", theme: "logement", groupe: "SOC", reponse: "avec",
        });
        const page = await prismaQuestionsListeRepository.getQuestionsPage({ ...FILTRES_QUESTIONS, reponse: "sans" });

        expect(page.total).toBe(1);
    });
});
