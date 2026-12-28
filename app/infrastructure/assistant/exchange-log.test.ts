/** @jest-environment node */
import { exchangeToMarkdown } from "@/app/infrastructure/assistant/exchange-log";

it("montre les consignes, la question, l'outil demandé, son résultat et la réponse", () => {
    const log = exchangeToMarkdown({
        model: "claude-test",
        max_tokens: 10,
        system: [{ type: "text", text: "Donne la législature.", cache_control: { type: "ephemeral" } }],
        tools: [{ name: "chiffrer", input_schema: { type: "object" } }],
        messages: [
            { role: "user", content: "Combien de membres ?" },
            { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "chiffrer", input: { legislature: 17 } }] },
            { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: '{"valeur":120}' }] },
            { role: "assistant", content: [{ type: "text", text: "120 membres." }] },
        ],
    });

    const parts = ["claude-test", "Donne la législature.", "Combien de membres ?", "Demande l'outil « chiffrer »", '"valeur": 120', "120 membres."];
    const positions = parts.map((part) => log.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
});
