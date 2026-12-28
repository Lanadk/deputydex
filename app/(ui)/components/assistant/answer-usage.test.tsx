import { render } from "@testing-library/react";
import { AnswerUsage } from "@/app/(ui)/components/assistant/answer-usage";

const usage = { inputTokens: 1, outputTokens: 1, searches: 3, documents: 12, costEuros: 0.0056 };

it.each([
    [usage, "3 recherches · 12 documents consultés · environ 0,006 €"],
    [{ ...usage, searches: 1, documents: 1, costEuros: 0.0004 }, "1 recherche · 1 document consulté · moins de 0,001 €"],
    [{ ...usage, searches: 0, documents: 0, costEuros: null }, "0 recherche · 0 document consulté"],
])("résume ce que la réponse a demandé (%#)", (given, expected) => {
    expect(render(<AnswerUsage usage={given} />).container.textContent).toBe(expected);
});
