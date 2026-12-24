import { buildReponsesRecit, QUESTIONS_REPONSES_SECTION } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/questions-gouvernement/reponses.sections";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";

const suivi: QuestionsSuiviDTO = {
    legislature: 17,
    reponses: {
        dateReference: "2026-12-01", ecrites: 200, repondues: 50, enAttente: 140, closes: 10, enAttente2Mois: 30,
        delaiMedianJours: 80, delais: { unMois: 10, deuxMois: 10, quatreMois: 10, sixMois: 10, douzeMois: 5, plus: 5 },
    },
    ministeres: [],
};
const vide: QuestionsSuiviDTO = { legislature: 16, reponses: null, ministeres: [] };

const charger = async (dto: QuestionsSuiviDTO) => {
    jest.spyOn(questionsGateway, "getQuestionsSuivi").mockResolvedValue(dto);
    return QUESTIONS_REPONSES_SECTION.gatewayFn!({ legislature: dto.legislature });
};

describe("section des réponses du Gouvernement", () => {
    afterEach(() => jest.restoreAllMocks());

    it("alimente les chiffres, les graphiques et le tableau", async () => {
        const data = await charger(suivi);

        expect(data).toMatchObject({
            "kpi-questions-delai-median": { data: { value: "80 jours" } },
            "kpi-questions-attente": { data: { value: "30" } },
            "table-questions-ministeres": [],
        });
        expect(JSON.stringify(buildReponsesRecit(suivi))).toContain("25 %");
    });

    it("le dit quand il n'y a pas de question écrite", async () => {
        const data = await charger(vide);

        expect(data).toMatchObject({
            "kpi-questions-delai-median": { data: { value: "—" } },
            "kpi-questions-attente": { data: { value: "—" } },
            "chart-questions-etats": { data: [] },
        });
        expect(JSON.stringify(buildReponsesRecit(vide))).toContain("indisponibles");
    });
});
