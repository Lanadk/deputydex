import type { ReactNode } from "react";
import Link from "next/link";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { SEARCH_KIND_ICONS, SEARCH_KIND_LABELS } from "@/app/(ui)/components/search/search-kinds";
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

/** Les voix pour et contre d'un scrutin, en une barre. */
function VoteBar({ votes }: { votes: NonNullable<SearchHitDTO["votes"]> }) {
    const share = (votes.for / Math.max(1, votes.for + votes.against)) * 100;
    return (
        <div className="search-hit__votes">
            <div className="search-hit__bar" aria-hidden="true">
                <span style={{ width: `${share}%` }} />
            </div>
            <span>{`${votes.for} pour, ${votes.against} contre`}</span>
        </div>
    );
}

export function SearchHitItem({ hit }: { hit: SearchHitDTO }) {
    const Icon = SEARCH_KIND_ICONS[hit.kind];
    // Vide par défaut : une réponse d'une version plus ancienne du serveur ne casse pas la page.
    const { positions = [] } = hit;
    const details = [
        hit.author && (hit.groupCode ? `${hit.author} (${hit.groupCode})` : hit.author),
        hit.date && formatJourLongFr(hit.date),
        hit.legislature && `${hit.legislature}e législature`,
        ...hit.details,
    ].filter(Boolean);

    return (
        <article className={`search-hit search-hit--${hit.kind}`}>
            <p className="search-hit__meta">
                <span className="search-hit__kind">
                    <Icon size={14} aria-hidden="true" />
                    {SEARCH_KIND_LABELS[hit.kind]}
                </span>
                {hit.badge && (
                    <span className={hit.tone ? `search-chip search-chip--${hit.tone}` : "search-chip"}>
                        {hit.badge}
                    </span>
                )}
                {positions.map(({ value, label }) => (
                    <span key={label} className={`search-chip search-chip--${value}`}>
                        {label}
                    </span>
                ))}
            </p>
            <h3 className="search-hit__title">
                <HitLink url={hit.url}>
                    <Highlighted segments={hit.title} />
                </HitLink>
            </h3>
            {hit.excerpt.length > 0 && (
                <p className="search-hit__excerpt">
                    <Highlighted segments={hit.excerpt} />
                </p>
            )}
            {hit.votes && <VoteBar votes={hit.votes} />}
            <p className="search-hit__details">{details.join(" · ")}</p>
            {hit.kind === "dossiers" && (
                <Link className="search-pill search-hit__action" href={`/search?dossier=${hit.id}`} prefetch={false}>
                    Voir ses amendements et scrutins
                </Link>
            )}
        </article>
    );
}
