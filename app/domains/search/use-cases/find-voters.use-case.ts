import type { IScrutinDetailRepository } from "@/app/domains/scrutins/repositories/IScrutinDetailRepository";
import { HIGHLIGHT_END, HIGHLIGHT_START } from "@/app/domains/search/constants/search.constants";
import type { BallotVotersDTO, VoterGroupDTO } from "@/app/domains/search/dto/search-result.dto";
import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import type { VotePosition } from "@/app/domains/votes/vote-position";

/** Les scrutins détaillés ; les autres restent dans la liste des résultats. */
const DETAILED_BALLOTS = 3;
const NO_GROUP = "Groupe non renseigné";
/** Les votes qui portent sur un texte entier passent avant ceux d'un article ou d'un amendement. */
const WHOLE_TEXT = /^(?:l['’]ensemble|la proposition de résolution|la motion de censure)/i;

export type VoteRepository = Pick<IScrutinDetailRepository, "getScrutinVotes">;

/** Le titre sans les marques de surlignage du moteur. */
const plain = (title: string) => title.replaceAll(HIGHLIGHT_START, "").replaceAll(HIGHLIGHT_END, "");

const byWholeTextThenDate = (a: SearchHitEntity, b: SearchHitEntity) =>
    Number(WHOLE_TEXT.test(plain(b.title))) - Number(WHOLE_TEXT.test(plain(a.title))) || (b.date ?? 0) - (a.date ?? 0);

async function votersOf(
    repository: VoteRepository,
    ballot: SearchHitEntity,
    positions: VotePosition[],
    groupCodes: string[],
): Promise<BallotVotersDTO> {
    const votes = (await repository.getScrutinVotes(ballot.id)).filter(
        ({ groupe_code }) => groupCodes.length === 0 || groupCodes.includes(groupe_code ?? ""),
    );
    const title = plain(ballot.title);
    return {
        uid: ballot.id,
        title,
        date: ballot.date === null ? null : new Date(ballot.date * 1000).toISOString().slice(0, 10),
        result: ballot.category,
        censure: /motion de censure/i.test(title),
        positions: positions.map((position) => {
            const groups = new Map<string, VoterGroupDTO>();
            const cast = votes.filter((vote) => vote.position === position);
            for (const vote of cast) {
                const label = vote.groupe_label ?? NO_GROUP;
                const group = groups.get(label) ?? { code: vote.groupe_code, label, deputies: [] };
                const name = [vote.prenom, vote.nom].filter(Boolean).join(" ") || vote.depute_uid;
                group.deputies.push({ uid: vote.depute_uid, name });
                groups.set(label, group);
            }
            return {
                position,
                total: cast.length,
                groups: [...groups.values()].sort(
                    (a, b) => b.deputies.length - a.deputies.length || a.label.localeCompare(b.label, "fr"),
                ),
            };
        }),
    };
}

/** Qui a voté, scrutin par scrutin. */
export function findVotersUseCase(
    repository: VoteRepository,
    ballots: SearchHitEntity[],
    positions: VotePosition[],
    groupCodes: string[],
): Promise<BallotVotersDTO[]> {
    return Promise.all(
        [...ballots]
            .sort(byWholeTextThenDate)
            .slice(0, DETAILED_BALLOTS)
            .map((ballot) => votersOf(repository, ballot, positions, groupCodes)),
    );
}