/** Dollars par million de tokens : https://platform.claude.com/docs/en/about-claude/pricing (relevé le 2026-12-28). */
interface Price {
    input: number;
    cacheWrite: number;
    cacheRead: number;
    output: number;
}

const HAIKU: Price = { input: 0.1, cacheWrite: 0.125, cacheRead: 0.01, output: 0.5 };
const HAIKU_LONG_PROMPT: Price = { input: 0.5, cacheWrite: 0.625, cacheRead: 0.05, output: 2.5 };
const HAIKU_LONG_PROMPT_FROM = 100_000;

const PRICES: Record<string, (promptTokens: number) => Price> = {
    "claude-haiku-5-5": (promptTokens) => (promptTokens > HAIKU_LONG_PROMPT_FROM ? HAIKU_LONG_PROMPT : HAIKU),
    "claude-sonnet-5-6": () => ({ input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 }),
    "claude-opus-5-6": () => ({ input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 }),
};

/** Taux de référence de la BCE du 2026-12-24. Le prix affiché est une estimation. */
const DOLLARS_PER_EURO = 1.0695;

export interface ClaudeUsage {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens: number | null;
    cache_read_input_tokens: number | null;
}

/** Le prix d'un appel, en euros ; `null` si le tarif du modèle n'est pas connu ici. */
export function costInEuros(model: string, usage: ClaudeUsage): number | null {
    const priceOf = Object.hasOwn(PRICES, model) ? PRICES[model] : undefined;
    if (!priceOf) return null;
    const written = usage.cache_creation_input_tokens ?? 0;
    const read = usage.cache_read_input_tokens ?? 0;
    const price = priceOf(usage.input_tokens + written + read);
    const dollars =
        usage.input_tokens * price.input + written * price.cacheWrite + read * price.cacheRead + usage.output_tokens * price.output;
    return dollars / 1_000_000 / DOLLARS_PER_EURO;
}
