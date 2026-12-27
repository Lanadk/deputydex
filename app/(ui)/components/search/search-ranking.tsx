import Link from "next/link";
import type { RankingDTO } from "@/app/domains/search/dto/search-result.dto";

/** Le classement demandé, en barres de 0 à 100 %. */
export function SearchRanking({ ranking }: { ranking: RankingDTO }) {
    return (
        <section className="search-charts" aria-label={ranking.title}>
            <h2 className="search-charts__title">{ranking.title}</h2>
            {ranking.rows.length === 0 ? (
                <p className="search-results__count">Aucune donnée sur cette période.</p>
            ) : (
                <ol className="search-ranking">
                    {ranking.rows.map((row) => (
                        <li key={row.uid} className="search-ranking__row">
                            <Link href={`/deputes/${row.uid}`} prefetch={false}>
                                {row.name}
                                {row.group ? ` (${row.group})` : ""}
                            </Link>
                            <meter
                                className="search-breakdown__bar"
                                min={0}
                                max={100}
                                value={row.rate}
                                aria-hidden="true"
                            />
                            <span>{row.rate} %</span>
                        </li>
                    ))}
                </ol>
            )}
            <p className="search-results__count">
                Taux {ranking.unit}. Une estimation reconstituée à partir des votes, des prises de parole et des
                présences en commission, pas un pointage. Les mandats très courts sont écartés.
            </p>
            <Link className="search-charts__link" href="/statistics/chiffres-cles/participation-presence">
                Participation et présence
            </Link>
        </section>
    );
}
