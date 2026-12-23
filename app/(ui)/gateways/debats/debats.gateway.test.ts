import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

jest.mock("@/app/(ui)/_shared/http/get-json", () => ({ getJson: jest.fn() }));

describe("gateways des débats et des questions", () => {
    it("appellent les routes avec leurs paramètres", () => {
        debatsGateway.getDebats(17, { q: "a", genre: "", mois: "2026-11", groupe: "", depute: "", page: 2 });
        debatsGateway.getDeputeDebats("PA1", 17);
        debatsGateway.getDeputeParoles("PA1", 17, "d/1");
        questionsGateway.getQuestions(17);
        questionsGateway.getDeputeQuestions("PA1", 17);
        questionsGateway.getQuestionsListe(17, { q: "", type: "QE", theme: "t", groupe: "", reponse: "", page: 1 });
        questionsGateway.getDeputeQuestionsListe("PA1", 17);
        questionsGateway.getThemesQuestions(17, "QG");
        questionsGateway.getQuestionTexte("Q1");

        expect((getJson as jest.Mock).mock.calls.map(([url]) => url)).toEqual([
            "/api/debats/17?q=a&genre=&mois=2026-11&groupe=&depute=&page=2",
            "/api/deputes/PA1/debats/17",
            "/api/deputes/PA1/debats/17/d%2F1",
            "/api/questions/17",
            "/api/deputes/PA1/questions/17",
            "/api/questions/17/liste?q=&type=QE&theme=t&groupe=&reponse=&page=1",
            "/api/deputes/PA1/questions/17/liste",
            "/api/questions/17/themes?type=QG",
            "/api/questions/texte/Q1",
        ]);
    });
});
