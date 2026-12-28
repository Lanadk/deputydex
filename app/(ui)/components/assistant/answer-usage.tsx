import { compter } from "@/app/_shared/utils/compter";
import type { AssistantAnswerDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

const SMALLEST_SHOWN = 0.001;

function costLabel(euros: number): string {
    if (euros < SMALLEST_SHOWN) return "moins de 0,001 €";
    return `environ ${euros.toLocaleString("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €`;
}

/** Ce qu'une réponse a demandé : recherches, documents, prix estimé. */
export function AnswerUsage({ usage: { searches, documents, costEuros } }: Readonly<{ usage: AssistantAnswerDTO["usage"] }>) {
    const parts = [compter(searches, "recherche"), compter(documents, "document consulté", "documents consultés")];
    if (costEuros !== null) parts.push(costLabel(costEuros));
    return <p className="assistant-answer__usage">{parts.join(" · ")}</p>;
}
