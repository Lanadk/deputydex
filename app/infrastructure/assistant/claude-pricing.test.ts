import { costInEuros } from "@/app/infrastructure/assistant/claude-pricing";

const usage = { input_tokens: 10_000, output_tokens: 2_000, cache_creation_input_tokens: 20_000, cache_read_input_tokens: 50_000 };
const inDollars = (model: string, over = {}) => (costInEuros(model, { ...usage, ...over }) ?? NaN) * 1.0695;

it("compte à part ce qui est écrit en cache et ce qui en est relu", () => {
    expect(inDollars("claude-haiku-5-5")).toBeCloseTo(0.001 + 0.0025 + 0.0005 + 0.001, 8);
});

it("applique le tarif des longs échanges, cache compris, au-delà de 100 000 tokens", () => {
    expect(inDollars("claude-haiku-5-5", { cache_read_input_tokens: 70_000 })).toBeCloseTo(0.0052, 8);
    expect(inDollars("claude-haiku-5-5", { cache_read_input_tokens: 70_001 })).toBeCloseTo(0.026, 5);
});

it("accepte un appel sans cache, et ne devine pas le prix d'un modèle inconnu", () => {
    expect(inDollars("claude-sonnet-5-6", { cache_creation_input_tokens: null, cache_read_input_tokens: null })).toBeCloseTo(0.04, 8);
    expect(costInEuros("claude-inconnu", usage)).toBeNull();
});
