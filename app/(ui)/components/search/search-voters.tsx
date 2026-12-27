import Link from "next/link";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import type { VotePosition } from "@/app/domains/votes/vote-position";
import { formatNombreFr } from "@/app/_shared/utils/number";

const HEADINGS: Record<VotePosition, string> = {
    pour: "Ont voté pour",
    contre: "Ont voté contre",
    abstention: "Se sont abstenus",
    non_votant: "N'ont pas voté",
};

const CHIPS: Record<VotePosition, string> = {
    pour: "search-chip search-chip--for",
    contre: "search-chip search-chip--against",
    abstention: "search-chip search-chip--abstention",
    non_votant: "search-chip",
};

const dateFr = (date: string) => new Date(date).toLocaleDateString("fr-FR", { timeZone: "UTC", dateStyle: "long" });

/** « qui a voté… » : les noms, scrutin par scrutin, rangés par groupe. */
export function SearchVoters({ voters }: { voters: NonNullable<SearchResultDTO["voters"]> }) {
    return (
        <section className="search-voters" aria-label="Qui a voté">
            {voters.total > voters.ballots.length && (
                <p className="search-results__count">
                    {formatNombreFr(voters.total, { max: 0 })} scrutins correspondent : voici les votes de{" "}
                    {voters.ballots.length} d’entre eux, sur les textes entiers d’abord. Ils ne sont pas additionnés.
                </p>
            )}
            {voters.ballots.map((ballot) => (
                <article key={ballot.uid} className="search-hit">
                    <h3 className="search-hit__title">
                        <Link href={`/scrutins/${ballot.uid}`}>{ballot.title}</Link>
                    </h3>
                    <p className="search-hit__details">
                        {[ballot.date && dateFr(ballot.date), ballot.result].filter(Boolean).join(" · ")}
                    </p>
                    {ballot.censure && (
                        <p className="search-hit__details">Sur une motion de censure, seuls les votes pour sont comptés.</p>
                    )}
                    {ballot.positions.map(({ position, total, groups }) => (
                        <div key={position} className="search-voters__position">
                            <p>
                                <span className={CHIPS[position]}>
                                    {HEADINGS[position]} : {formatNombreFr(total, { max: 0 })}
                                </span>
                            </p>
                            {groups.map((group) => (
                                <details key={group.label} className="search-voters__group">
                                    <summary>
                                        {group.label} ({group.deputies.length})
                                    </summary>
                                    <ul className="search-voters__names">
                                        {group.deputies.map((deputy) => (
                                            <li key={deputy.uid}>
                                                <Link href={`/deputes/${deputy.uid}`}>{deputy.name}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            ))}
                        </div>
                    ))}
                </article>
            ))}
        </section>
    );
}