import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";
import { groupPositionLabel } from "@/app/domains/votes/vote-position";

/** Le vote d'un groupe, tel que `deputydex-search` l'indexe sur un scrutin. */
interface GroupVotes {
    code: string;
    position: string | null;
    members: number | null;
    votesFor: number;
    votesAgainst: number;
    abstentions: number;
    nonVoters: number;
    /** Ses députés de ce jour-là. */
    uids: string[];
}

/** Ceux que leur fonction empêche de voter. */
const NON_VOTE_CAUSES: Record<string, string> = {
    MG: "membre du Gouvernement",
    PAN: "préside l'Assemblée nationale",
    PSE: "préside la séance",
};

const listOf = <T>(item: ContentEntity, field: string) => (Array.isArray(item[field]) ? (item[field] as T[]) : []);
const groupVotesOf = (item: ContentEntity) => listOf<GroupVotes>(item, "groupVotes");

/** « Contre (0 pour, 88 contre…) » : une position sans ses voix ne dit pas combien ont voté. */
export function describeGroupVotes(item: ContentEntity): Record<string, string> | undefined {
    const groups = groupVotesOf(item);
    if (!groups.length) return undefined;
    return Object.fromEntries(groups.map(({ code, position, members, votesFor, votesAgainst, abstentions, nonVoters }) => [
        code,
        `${groupPositionLabel(position, votesFor + votesAgainst + abstentions)} (${votesFor} pour, ${votesAgainst} contre, ${abstentions} abstention, ${nonVoters} non-votant${members === null ? "" : ` ; ${members} membres`})`,
    ]));
}

export const nonVotersOf = (item: ContentEntity) =>
    listOf<{ uid: string; cause: string | null }>(item, "nonVoters").map(({ uid, cause }) => ({ uid, cause: NON_VOTE_CAUSES[cause ?? ""] ?? "cause inconnue" }));

export function positionOf(item: ContentEntity, uid: string): string {
    const voted = [["forUids", "pour"], ["againstUids", "contre"], ["abstentionUids", "abstention"]] as const;
    const found = voted.find(([field]) => listOf<string>(item, field).includes(uid));
    if (found) return found[1];
    return nonVotersOf(item).some((nonVoter) => nonVoter.uid === uid) ? "non-votant" : "n'a pas voté";
}

/** Les votants rangés sous leur groupe du jour du scrutin, qui n'est pas toujours leur groupe actuel. */
export function votersByGroup(item: ContentEntity, uids: string[], nameOf: (uid: string) => string): Record<string, string[]> {
    const groupOf = new Map(groupVotesOf(item).flatMap((group) => group.uids.map((uid) => [uid, group.code])));
    const voters: Record<string, string[]> = {};
    for (const uid of uids) (voters[groupOf.get(uid) ?? "groupe inconnu"] ??= []).push(nameOf(uid));
    return voters;
}
