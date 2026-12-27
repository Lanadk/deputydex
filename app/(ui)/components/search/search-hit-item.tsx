import type { ReactNode } from "react";
import Link from "next/link";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { SEARCH_KIND_LABELS } from "@/app/(ui)/components/search/search-kinds";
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

/** Page du site, page officielle de l'Assemblée, ou aucune. */
function HitLink({ url, children }: { url: string | null; children: ReactNode }) {
    if (!url) return children;
    if (url.startsWith("http")) {
        return (
            <a href={url} target="_blank" rel="noreferrer">
                {children}
            </a>
        );
    }
    return (
        <Link href={url} prefetch={false}>
            {children}
        </Link>
    );
}

export function SearchHitItem({ hit }: { hit: SearchHitDTO }) {
    const details = [
        hit.author && (hit.groupCode ? `${hit.author} (${hit.groupCode})` : hit.author),
        hit.date && formatJourLongFr(hit.date),
        hit.legislature && `${hit.legislature}e législature`,
        ...hit.details,
    ].filter(Boolean);

    return (
        <article className="search-hit">
            <h2 className="search-hit__title">
                <HitLink url={hit.url}>
                    <Highlighted segments={hit.title} />
                </HitLink>
            </h2>
            <p className="search-hit__meta">
                <BadgeLib text={SEARCH_KIND_LABELS[hit.kind]} variant="secondary" />
                {hit.badge && <BadgeLib text={hit.badge} variant="secondary" />}
                <span>{details.join(" · ")}</span>
            </p>
            {hit.kind === "dossiers" && (
                <Link className="search-link" href={`/search?dossier=${hit.id}`} prefetch={false}>
                    Voir ses amendements et scrutins
                </Link>
            )}
            {hit.excerpt.length > 0 && (
                <p className="search-hit__excerpt">
                    <Highlighted segments={hit.excerpt} />
                </p>
            )}
        </article>
    );
}
