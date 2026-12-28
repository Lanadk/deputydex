import Link from "next/link";
import type { ReactNode } from "react";
import type { AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

type Sources = Readonly<{ sources: AssistantSourceDTO[] }>;

const INLINE = /(\*\*[^*]+\*\*|\[\d+(?:, \d+)*\])/g;
const ITEM = /^\s*(?:[-*•]|\d+\.)\s+/;

function Citation({ refs, sources }: Sources & Readonly<{ refs: number[] }>) {
    return (
        <sup className="assistant-citation">
            {refs.map((ref) => {
                const source = sources.find((candidate) => candidate.ref === ref);
                return source?.url
                    ? <Link key={ref} href={source.url} title={source.title} aria-label={`Source ${ref} : ${source.title}`}>{ref}</Link>
                    : <span key={ref}>{ref}</span>;
            })}
        </sup>
    );
}

function inline(text: string, sources: AssistantSourceDTO[]): ReactNode[] {
    return text.split(INLINE).map((part, i) => {
        if (part.startsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^\[\d/.test(part)) return <Citation key={i} refs={part.slice(1, -1).split(", ").map(Number)} sources={sources} />;
        return part;
    });
}

/** Au-delà, les sources sont repliées : elles seraient plus longues que la réponse. */
const SOURCES_SHOWN = 5;

interface Block {
    list: boolean;
    lines: string[];
}

/** Les lignes qui se suivent, réunies en listes ou en paragraphes. */
function toBlocks(text: string): Block[] {
    const blocks: Block[] = [];
    let afterBlank = true;
    for (const line of text.split("\n")) {
        if (!line.trim()) {
            afterBlank = true;
            continue;
        }
        const list = ITEM.test(line);
        const content = line.replace(ITEM, "");
        const last = blocks.at(-1);
        // Une ligne vide entre deux puces ne coupe pas la liste.
        if (last?.list === list && (list || !afterBlank)) last.lines.push(content);
        else blocks.push({ list, lines: [content] });
        afterBlank = false;
    }
    return blocks;
}

/** Une réponse de l'assistant : paragraphes, listes, gras et sources cliquables. */
export function AnswerText({ text, sources }: Sources & Readonly<{ text: string }>) {
    return (
        <div className="assistant-answer">
            {toBlocks(text).map((block, i) => (block.list
                ? <ul key={i}>{block.lines.map((line, j) => <li key={j}>{inline(line, sources)}</li>)}</ul>
                : <p key={i}>{inline(block.lines.join(" "), sources)}</p>))}
            {sources.length > 0 && (
                <details className="assistant-answer__sources" open={sources.length <= SOURCES_SHOWN}>
                    <summary>Sources ({sources.length})</summary>
                    <ol>
                        {sources.map(({ ref, title, url }) => (
                            <li key={ref} value={ref}>{url ? <Link href={url}>{title}</Link> : title}</li>
                        ))}
                    </ol>
                </details>
            )}
        </div>
    );
}
