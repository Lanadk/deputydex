import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { AnswerCards } from "@/app/(ui)/components/assistant/answer-cards";
import { AnswerFigures } from "@/app/(ui)/components/assistant/answer-figures";
import { AnswerUsage } from "@/app/(ui)/components/assistant/answer-usage";
import { coloredText } from "@/app/(ui)/components/assistant/colored-text";
import type { AssistantAnswerDTO, AssistantMentionsDTO, AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

type Sources = Readonly<{ sources: AssistantSourceDTO[] }>;

const INLINE = /(\*\*[^*]+\*\*|\[\d+(?:, \d+)*\])/g;
const ITEM = /^\s*(?:[-*•]|\d+\.)\s+/;

function Citation({ refs, sources }: Sources & Readonly<{ refs: number[] }>) {
    return (
        <sup className="assistant-citation">
            {refs.map((ref) => {
                const source = sources.find((candidate) => candidate.ref === ref);
                return source?.url
                    ? <Link key={ref} href={source.url} title={`${source.origin} · ${source.title}`} aria-label={`Source ${ref} : ${source.origin}, ${source.title}`}>{ref}</Link>
                    : <span key={ref}>{ref}</span>;
            })}
        </sup>
    );
}

function inline(text: string, sources: AssistantSourceDTO[], mentions: AssistantMentionsDTO): ReactNode[] {
    return text.split(INLINE).map((part, i) => {
        if (part.startsWith("**") && part.length > 4) return <strong key={i}>{coloredText(part.slice(2, -2), mentions)}</strong>;
        if (/^\[\d/.test(part)) return <Citation key={i} refs={part.slice(1, -1).split(", ").map(Number)} sources={sources} />;
        return <Fragment key={i}>{coloredText(part, mentions)}</Fragment>;
    });
}

/** Au-delà, les sources sont repliées : elles seraient plus longues que la réponse. */
const SOURCES_SHOWN = 5;

/** « Amendement (3), Scrutin (1) » : lisible même quand la liste est repliée. */
function originsOf(sources: AssistantSourceDTO[]): string {
    const counts = new Map<string, number>();
    for (const { origin } of sources) counts.set(origin, (counts.get(origin) ?? 0) + 1);
    return [...counts].map(([origin, count]) => `${origin} (${count})`).join(", ");
}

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

/** Une réponse de l'assistant : chiffres clés, texte, fiches, puis sources cliquables. */
export function AnswerText({ answer: { text, sources, figures, cards, mentions, unverifiedNumbers, usage } }: Readonly<{ answer: AssistantAnswerDTO }>) {
    return (
        <div className="assistant-answer">
            <AnswerFigures figures={figures} />
            {toBlocks(text).map((block, i) => (block.list
                ? <ul key={i}>{block.lines.map((line, j) => <li key={j}>{inline(line, sources, mentions)}</li>)}</ul>
                : <p key={i}>{inline(block.lines.join(" "), sources, mentions)}</p>))}
            {unverifiedNumbers.length > 0 && (
                <p className="assistant-answer__warning">
                    <strong>À vérifier : {unverifiedNumbers.join(" ; ")}.</strong> {unverifiedNumbers.length > 1
                        ? "Ces nombres ne figurent pas tels quels dans les données lues. L'IA les a peut-être calculés, ou se trompe."
                        : "Ce nombre ne figure pas tel quel dans les données lues. L'IA l'a peut-être calculé, ou se trompe."}
                </p>
            )}
            <AnswerCards cards={cards} />
            {sources.length > 0 && (
                <details className="assistant-answer__sources" open={sources.length <= SOURCES_SHOWN}>
                    <summary>Sources ({sources.length}) <span className="assistant-source__detail">{originsOf(sources)}</span></summary>
                    <ol>
                        {sources.map(({ ref, origin, title, detail, excerpt, url }) => (
                            <li key={ref} value={ref}>
                                <BadgeLib text={origin} variant="secondary" />{" "}
                                {url ? <Link href={url}>{title}</Link> : title}
                                {detail && <span className="assistant-source__detail"> · {detail}</span>}
                                {excerpt && <blockquote className="assistant-source__excerpt">{excerpt}</blockquote>}
                            </li>
                        ))}
                    </ol>
                </details>
            )}
            <AnswerUsage usage={usage} />
        </div>
    );
}
