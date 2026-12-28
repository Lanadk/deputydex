import { formatJourLongFr } from "@/app/_shared/utils/date";
import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { AssistantCardDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";

/** Une valeur d'une statistique lue, que la réponse peut mettre en avant. */
export interface FigureRow {
    label: string;
    value: number | string;
}

/** « {{chiffre ID | ligne}} » ou « {{carte ID}} » : le modèle désigne, le site affiche. */
const MARK = /\{\{([^{}]*)\}\}/g;

/** « {{groupe EPR}} » reste dans le texte : un même sigle peut désigner autre chose. */
const GROUP_MARK = /^\{\{groupe [\w-]+\}\}$/;

export interface AnswerMark {
    kind: "chiffre" | "carte";
    id: string;
    row: string;
}

/** Sépare le texte de ses marques. Une marque mal formée est retirée sans rien afficher. */
export function splitMarks(answer: string): { text: string; marks: AnswerMark[] } {
    const marks = [...answer.matchAll(MARK)].flatMap(([, content = ""]): AnswerMark[] => {
        const [head = "", ...rest] = content.split("|").map((part) => part.trim());
        const [kind, id, ...extra] = head.split(/\s+/);
        if ((kind !== "chiffre" && kind !== "carte") || !id || extra.length) return [];
        return [{ kind, id, row: rest.join(" | ") }];
    });
    const text = answer
        .replace(MARK, (mark) => (GROUP_MARK.test(mark) ? mark : ""))
        .replace(/^[ \t]*[-*•]?[ \t]*$/gm, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    return { text, marks };
}

const comparable = (label: string) => normalizeForSearch(label).replace(/\s+/g, " ").trim();

/** La ligne désignée. Absente ou en double : aucune, plutôt qu'un chiffre au hasard. */
export function findRow(rows: FigureRow[], label: string): FigureRow | null {
    const found = label ? rows.filter((row) => comparable(row.label) === comparable(label)) : rows;
    return found.length === 1 ? (found[0] ?? null) : null;
}

/** « 1. Ada Martin (SOC, PA1) », « 1 · En séance | RN » : l'identifiant et le numéro d'ordre ne servent pas au lecteur. */
export const readableLabel = (label: string) =>
    label.replace(/,? ?\bPA\d+\b/g, "").replace(" ()", "").split(" | ").map((part) => part.replace(/^\d+ · /, "")).join(" · ");

const text = (value: unknown) => (typeof value === "string" && value ? value : null);
const count = (value: unknown) => (typeof value === "number" ? value : 0);

/** Ce que montre la carte d'un document ; `null` : ce contenu n'a pas de carte. */
export function cardOf(kind: ContentKind, item: ContentEntity, { title, url }: { title: string; url: string | null }): AssistantCardDTO | null {
    if (kind === "deputes" && url) return { kind, id: item.id, title, url, groupCode: text(item.currentGroup) };
    if (kind === "groupes" && url) return { kind, id: text(item.currentCode) ?? item.id, title, url };
    if (kind === "scrutins") {
        const day = typeof item.date === "number" ? new Date(item.date * 1000).toISOString().slice(0, 10) : null;
        return {
            kind,
            id: item.id,
            title: text(item.title) ?? title,
            url,
            date: day && formatJourLongFr(day),
            outcome: text(item.category),
            votes: { for: count(item.votesFor), against: count(item.votesAgainst), abstentions: count(item.abstentions) },
        };
    }
    return null;
}
