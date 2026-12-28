import { countPhrase, excerpt, plain } from "@/app/domains/assistant/phrase-count";
import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { isoDay } from "@/app/domains/assistant/source-book";

/** « l'amendement n° 503 de M. Armand à l'article 3 ». Un sous-amendement ne modifie qu'un autre amendement. */
const AMENDMENT_BALLOT = /^(?:le |l['’])amendement n°\s?(\d+)/;
const EVERYTHING = { words: "", sort: [], offset: 0, limit: 10_000 };
const RATIONALE_LENGTH = 400;
/** Cité une seule fois, le sujet n'est souvent qu'un exemple. */
const MIN_MENTIONS = 2;
/** Lus pour un gardé : beaucoup seront écartés. */
const CANDIDATES_PER_BALLOT = 4;

export interface KeyBallot {
    ballot: ContentEntity;
    amendment: ContentEntity;
    /** Le passage de l'exposé des motifs qui parle du sujet. */
    rationale: string;
}

const turnout = ({ votesFor, votesAgainst, abstentions }: ContentEntity) => Number(votesFor ?? 0) + Number(votesAgainst ?? 0) + Number(abstentions ?? 0);

const textOf = ({ text }: ContentEntity) => (typeof text === "string" ? text : "");

function isOnSubject(amendment: ContentEntity, expressions: string[], except: string[]): boolean {
    const text = textOf(amendment);
    const mentions = expressions.reduce((total, phrase) => total + countPhrase(text, phrase), 0);
    return mentions >= MIN_MENTIONS && !except.some((phrase) => countPhrase(text, phrase) > 0);
}

/** L'exposé des motifs dit ce que veut l'amendement ; le dispositif ne cite souvent que des alinéas. */
function rationaleOf(amendment: ContentEntity, expressions: string[]): string {
    const rationale = textOf(amendment).slice(Number(amendment.rationaleAt ?? 0));
    return excerpt(rationale, expressions.find((phrase) => countPhrase(rationale, phrase) > 0) ?? "", RATIONALE_LENGTH);
}

/**
 * Les votes d'un texte sur les amendements qui parlent du sujet, ceux qui ont réuni le plus de votants d'abord.
 * Un scrutin ne porte pas l'identifiant de son amendement : son numéro, son auteur et le jour du vote le désignent.
 */
export async function findKeyBallotsUseCase(
    repository: IContentRepository,
    { expressions, except, filters, count }: { expressions: string[]; except: string[]; filters: string[]; count: number },
): Promise<KeyBallot[]> {
    const pages = await Promise.all(
        expressions.map((phrase) => repository.search("amendements", { ...EVERYTHING, phrase, filters, fields: ["id", "number", "author", "resultDay"] })),
    );
    const amendments = new Map(pages.flatMap((page) => page.items).filter(({ resultDay }) => resultDay).map((item) => [item.id, item]));
    if (!amendments.size) return [];
    const byVote = Map.groupBy(amendments.values(), ({ number, resultDay }) => `${String(resultDay)}|${String(number)}`);
    const days = [...new Set([...amendments.values()].map(({ resultDay }) => Date.parse(String(resultDay)) / 1000))];
    const ballots = await repository.search("scrutins", {
        ...EVERYTHING, phrase: "", filters: [`date IN [${days.join(", ")}]`], fields: ["id", "title", "date", "votesFor", "votesAgainst", "abstentions"],
    });
    const linked = ballots.items.flatMap((ballot) => {
        const [, number] = AMENDMENT_BALLOT.exec(String(ballot.title)) ?? [];
        const title = plain(String(ballot.title));
        const amendment = byVote.get(`${isoDay(ballot.date) ?? ""}|${number ?? ""}`)?.find(({ author }) => {
            const surname = plain(String(author ?? "").split(" ").slice(1).join(" "));
            return surname.trim() && title.includes(surname);
        });
        return amendment ? [{ ballotId: ballot.id, amendmentId: amendment.id, turnout: turnout(ballot) }] : [];
    });
    // Les votes disputés par beaucoup de députés disent le mieux où chacun se place.
    const best = linked.sort((a, b) => b.turnout - a.turnout).slice(0, count * CANDIDATES_PER_BALLOT);
    const [fullBallots, fullAmendments] = await Promise.all([
        repository.findByIds("scrutins", best.map(({ ballotId }) => ballotId)),
        repository.findByIds("amendements", best.map(({ amendmentId }) => amendmentId)),
    ]);
    return best.flatMap(({ ballotId, amendmentId }) => {
        const ballot = fullBallots.find(({ id }) => id === ballotId);
        const amendment = fullAmendments.find(({ id }) => id === amendmentId);
        if (!ballot || !amendment || !isOnSubject(amendment, expressions, except)) return [];
        return [{ ballot, amendment, rationale: rationaleOf(amendment, expressions) }];
    }).slice(0, count);
}