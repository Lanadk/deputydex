import Link from "next/link";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";
import type { SearchHitDTO, TextSegmentDTO } from "@/app/domains/search/dto/search-hit.dto";

function Highlighted({ segments }: { segments: TextSegmentDTO[] }) {
    return segments.map((segment, index) =>
        segment.match ? (
            <mark key={index} className="search-hit__match">
                {segment.text}
            </mark>
        ) : (
            <span key={index}>{segment.text}</span>
        ),
    );
}

export function SearchHitItem({ hit }: { hit: SearchHitDTO }) {
    const details = [
        hit.author && (hit.groupCode ? `${hit.author} (${hit.groupCode})` : hit.author),
        hit.date && formatJourLongFr(hit.date),
        hit.legislature && `${hit.legislature}e législature`,
        hit.answered ? "Avec réponse" : "Sans réponse",
    ].filter(Boolean);

    return (
        <article className="search-hit">
            <h2 className="search-hit__title">
                <Link href={hit.url} prefetch={false}>
                    <Highlighted segments={hit.title} />
                </Link>
            </h2>
            <p className="search-hit__meta">
                {hit.category && <BadgeLib text={TYPE_QUESTION_LABELS[hit.category]} variant="secondary" />}
                <span>{details.join(" · ")}</span>
            </p>
            {hit.excerpt.length > 0 && (
                <p className="search-hit__excerpt">
                    <Highlighted segments={hit.excerpt} />
                </p>
            )}
        </article>
    );
}
