import { DEPUTE_PRISES_DE_PAROLE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/prises-de-parole.sections";
import { DEPUTE_QUESTIONS_LISTE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/questions-liste.sections";
import { DEPUTE_QUESTIONS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/debats/questions.sections";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";

jest.mock("@/app/(ui)/gateways/debats/debats.gateway", () => ({
    debatsGateway: { getDeputeDebats: jest.fn(), getDeputeParoles: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/questions/questions.gateway", () => ({
    questionsGateway: { getDeputeQuestions: jest.fn(), getDeputeQuestionsListe: jest.fn(), getQuestionTexte: jest.fn() },
}));

/* eslint-disable @typescript-eslint/no-explicit-any -- la config d'un bloc est effacée par defineSection */
const PARAMS = { uid: "PA1", legislature: 17 };
const config = (section: { blocks: unknown[] }) => (section.blocks[0] as any).config;

const debat = { id: "d1", jour: "2026-12-02", titre: null, paragraphes: 2, orateurs: null, principauxOrateurs: [] };
const question = {
    uid: "Q1", type: "QE", numero: 1, date: "2026-10-01", rubrique: "logement", sujet: null, ministere: "Logement",
    auteurUid: "PA1", auteur: "Jean", auteurPhoto: null, groupeCode: null, dateReponse: null, repondue: false,
};

describe("sections Débats de la fiche député", () => {
    it("charge les débats puis les prises de parole de l'un d'eux", async () => {
        (debatsGateway.getDeputeDebats as jest.Mock).mockResolvedValue([debat]);
        (debatsGateway.getDeputeParoles as jest.Mock).mockResolvedValue([
            { id: "1", orateur: "M. Jean", photo: null, groupeCode: null, texte: "Bonjour." },
        ]);
        const liste = config(DEPUTE_PRISES_DE_PAROLE_SECTION);

        expect(await DEPUTE_PRISES_DE_PAROLE_SECTION.gatewayFn!(PARAMS)).toEqual({ "depute-debats-list": [debat] });
        expect(liste.toCard(debat)).toMatchObject({ title: "Séance, hors ordre du jour" });
        expect(await liste.loadItems(debat, PARAMS)).toMatchObject([{ id: "1", summary: "Bonjour." }]);
        expect([liste.getRowKey(debat), liste.getSearchText(debat), liste.countLabel(2)]).toEqual(["d1", "", "2 débat(s)"]);
        for (const tri of liste.sortOptions) expect(tri.compare(debat, debat)).toBe(0);
    });

    it("charge les questions puis le texte de l'une d'elles", async () => {
        (questionsGateway.getDeputeQuestionsListe as jest.Mock).mockResolvedValue([question]);
        (questionsGateway.getQuestionTexte as jest.Mock).mockResolvedValue({ question: "Pourquoi ?", reponse: "Parce que." });
        const liste = config(DEPUTE_QUESTIONS_LISTE_SECTION);

        expect(await DEPUTE_QUESTIONS_LISTE_SECTION.gatewayFn!(PARAMS)).toEqual({ "depute-questions-list": [question] });
        expect(liste.toCard(question)).toMatchObject({ title: "Logement", badges: ["Logement", "Sans réponse"] });
        expect(await liste.loadItems(question, PARAMS)).toHaveLength(2);
        expect([liste.getRowKey(question), liste.countLabel(1), liste.getSearchText(question)]).toEqual(["Q1", "1 question(s)", "logement Logement"]);
        expect(liste.toggles[0].keep(question)).toBe(true);
        for (const tri of liste.sortOptions) expect(tri.compare(question, question)).toBe(0);
    });

    it("chiffre les questions et leurs thèmes", async () => {
        const themes = [{ theme: "logement", questions: 2, rang: 1 }];
        (questionsGateway.getDeputeQuestions as jest.Mock).mockResolvedValue({ qe: 1, qg: 2, qosd: 3, themes, questionsParMois: 1.5 });

        const data = await DEPUTE_QUESTIONS_SECTION.gatewayFn!(PARAMS);
        expect(data).toMatchObject({ "kpi-questions-par-mois": { data: { value: "1,5" } }, "table-questions-depute-themes": themes });

        (questionsGateway.getDeputeQuestions as jest.Mock).mockResolvedValue({ qe: 0, qg: 0, qosd: 0, themes: [], questionsParMois: null });
        expect(await DEPUTE_QUESTIONS_SECTION.gatewayFn!(PARAMS)).toMatchObject({ "kpi-questions-par-mois": { data: { value: "—" } } });

        const table = DEPUTE_QUESTIONS_SECTION.blocks.find((b) => b.type === "table") as any;
        for (const colonne of table.columns) expect(colonne.cell(themes[0])).toBeDefined();
        for (const colonne of table.export.csvColumns) expect(colonne.value(themes[0])).toBeDefined();
        expect(table.getRowKey(themes[0])).toBe("logement");
    });
});
