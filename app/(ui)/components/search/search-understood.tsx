import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import type { DeputyCountDTO, InterpretationDTO, SearchNotice } from "@/app/domains/search/dto/search-result.dto";

const NOTICES: Record<SearchNotice, string> = {
    votes: "La recherche ne couvre pas encore les votes : voici les questions posées.",
    amendments: "La recherche ne couvre pas encore les amendements : voici les questions posées.",
    debates: "La recherche ne couvre pas encore les débats : voici les questions posées.",
    texts: "La recherche ne couvre pas encore les textes de loi : voici les questions posées.",
    statistics: "La recherche ne mène pas encore aux statistiques : voici les questions posées.",
};

type Props = {
    interpretation: InterpretationDTO;
    onLiteral: () => void;
};

/** Dit ce qui a été déduit de la phrase, et laisse revenir aux mots tels quels. */
export function SearchUnderstood({ interpretation, onLiteral }: Props) {
    const { groups, deputy, labels, text, notices } = interpretation;
    const understood = [
        deputy && `député ${deputy.name}`,
        groups.length > 0 && `groupe ${groups.map((group) => group.label).join(", ")}`,
        ...labels,
        text && `mots « ${text} »`,
    ].filter(Boolean);

    return (
        <div className="search-understood">
            {notices.map((notice) => (
                <p key={notice} className="search-understood__notice">{NOTICES[notice]}</p>
            ))}
            {understood.length > 0 && (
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

/** La réponse à « quels députés… » : ceux qui reviennent le plus dans les résultats. */
export function SearchTopDeputies({ deputies, onSelect }: { deputies: DeputyCountDTO[]; onSelect: (uid: string) => void }) {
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
