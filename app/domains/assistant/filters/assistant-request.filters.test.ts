import { HISTORY_MAX_LENGTH, parseAssistantRequest, QUESTION_MAX_LENGTH } from "@/app/domains/assistant/filters/assistant-request.filters";

describe("parseAssistantRequest", () => {
    it("rend la question sans ses espaces, et sans historique par défaut", () => {
        expect(parseAssistantRequest({ question: " Qui ? " })).toEqual({ question: "Qui ?", history: [] });
    });

    it("ne garde que les derniers échanges", () => {
        const history = Array.from({ length: HISTORY_MAX_LENGTH + 2 }, (_, i) => ({ question: `Q${i}`, answer: `R${i}` }));

        expect(parseAssistantRequest({ question: "Et lui ?", history })?.history).toEqual(history.slice(2));
    });

    it("garde les nombres à vérifier d'une réponse, et ignore le reste", () => {
        const history = [{ question: "Q", answer: "57 députés", unverified: ["57", 3] }];

        expect(parseAssistantRequest({ question: "Et lui ?", history })?.history).toEqual([{ question: "Q", answer: "57 députés", unverified: ["57"] }]);
    });

    it.each([
        null,
        "Qui ?",
        {},
        { question: 3 },
        { question: "  " },
        { question: "a".repeat(QUESTION_MAX_LENGTH + 1) },
        { question: "Qui ?", history: "rien" },
        { question: "Qui ?", history: [{ question: "Q", answer: "" }] },
        { question: "Qui ?", history: [null] },
    ])("refuse %j", (body) => {
        expect(parseAssistantRequest(body)).toBeNull();
    });
});
