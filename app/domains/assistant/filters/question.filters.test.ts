import { parseQuestion, QUESTION_MAX_LENGTH } from "@/app/domains/assistant/filters/question.filters";

describe("parseQuestion", () => {
    it("rend la question sans ses espaces", () => {
        expect(parseQuestion({ question: " Qui ? " })).toBe("Qui ?");
    });

    it.each([null, "Qui ?", {}, { question: 3 }, { question: "  " }, { question: "a".repeat(QUESTION_MAX_LENGTH + 1) }])(
        "refuse %j",
        (body) => {
            expect(parseQuestion(body)).toBeNull();
        },
    );
});
