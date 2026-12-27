import Link from "next/link";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import type { BreakdownDTO, DeputyCountDTO, InterpretationDTO } from "@/app/domains/search/dto/search-result.dto";

type Props = {
    query: string;
    interpretation: InterpretationDTO;
    onLiteral: () => void;
};

/** Dit ce qui a été déduit de la phrase, mène aux pages qui répondent, et laisse revenir aux mots tels quels. */
export function SearchUnderstood({ query, interpretation, onLiteral }: Props) {
    const { groups, deputy, labels, text, notices, destinations } = interpretation;
    const deduced = deputy !== null || groups.length > 0 || labels.length > 0 || text !== query;
    const understood = [
        deputy && `député ${deputy.name}`,
        groups.length > 0 && `groupe ${groups.map((group) => group.label).join(", ")}`,
        ...labels,
        text && `mots « ${text} »`,
    ].filter(Boolean);

    return (
        <div className="search-understood">
            {notices.length > 0 && (
                <p className="search-understood__notice">
                    La recherche porte sur les questions : elle ne couvre pas encore {notices.join(", ")}.
                </p>
            )}
            {destinations.length > 0 && (
                <nav className="search-understood__links" aria-label="Pages qui répondent">
                    <span>Voir aussi :</span>
                    {destinations.map((destination) => (
                        <Link key={destination.href} href={destination.href} className="search-understood__link">
                            {destination.label}
                        </Link>
                    ))}
                </nav>
            )}
            {deduced && (
                <p>
                    Compris : {understood.join(" · ")}.{" "}
                    <BareButtonLib className="search-link" onClick={onLiteral}>
                        Chercher la phrase telle quelle
                    </BareButtonLib>
                </p>
            )}
        </div>
    );
}

/** Les résultats comptés par année, groupe ou ministère. */
export function SearchBreakdown({ breakdown }: { breakdown: BreakdownDTO }) {
    const highest = Math.max(...breakdown.rows.map((row) => row.count));
    return (
        <div className="search-breakdown">
            <h2 className="search-deputies__title">{breakdown.title}</h2>
            <ul>
                {breakdown.rows.map((row) => (
                    <li key={row.label} className="search-breakdown__row">
                        <span>{row.label}</span>
                        <meter
                            className="search-breakdown__bar"
                            min={0}
                            max={highest}
                            value={row.count}
                            aria-hidden="true"
                        />
                        <span>{row.count}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** La réponse à « quels députés… » : ceux qui reviennent le plus dans les résultats. */
export function SearchTopDeputies({
    deputies,
    onSelect,
}: {
    deputies: DeputyCountDTO[];
    onSelect: (uid: string) => void;
}) {
    return (
        <div className="search-deputies">
            <h2 className="search-deputies__title">Députés les plus présents</h2>
            <ol className="search-deputies__list">
                {deputies.map((deputy) => (
                    <li key={deputy.uid}>
                        <BareButtonLib className="search-deputies__item" onClick={() => onSelect(deputy.uid)}>
                            <strong>{deputy.name}</strong>
                            <span>
                                {deputy.group ? `${deputy.group} · ` : ""}
                                {deputy.count} question{deputy.count > 1 ? "s" : ""}
                            </span>
                        </BareButtonLib>
                    </li>
                ))}
            </ol>
        </div>
    );
}
