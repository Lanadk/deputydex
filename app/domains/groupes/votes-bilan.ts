import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { votePositionLabel } from "@/app/domains/votes/vote-position";

/**
 * Positions du bilan des votes d'un groupe, dans l'ordre d'affichage. Les
 * quatre premières sont celles de l'open data (voir `VotePosition`) ; « absent »
 * n'y figure pas : c'est un membre du groupe sans ligne de vote sur le scrutin.
 */
export const VOTES_BILAN_POSITIONS = ["pour", "contre", "abstention", "non_votant", "absent"] as const;
export type VotesBilanPosition = (typeof VOTES_BILAN_POSITIONS)[number];

export function votesBilanPositionLabel(position: VotesBilanPosition): string {
    return position === "absent" ? "Absent" : votePositionLabel(position);
}

function valeur(bilan: GroupeVotesBilanDTO, position: VotesBilanPosition): number {
    switch (position) {
        case "pour": return bilan.pour;
        case "contre": return bilan.contre;
        case "abstention": return bilan.abstention;
        case "non_votant": return bilan.nonVotant;
        case "absent": return bilan.absent;
    }
}

/** Le bilan en une liste position → nombre, dans l'ordre de `VOTES_BILAN_POSITIONS`. */
export function votesBilanPositions(bilan: GroupeVotesBilanDTO): { position: VotesBilanPosition; label: string; value: number }[] {
    return VOTES_BILAN_POSITIONS.map((position) => ({ position, label: votesBilanPositionLabel(position), value: valeur(bilan, position) }));
}

/** Votes exprimés : pour + contre + abstention. */
export function votesExprimes(bilan: GroupeVotesBilanDTO): number {
    return bilan.pour + bilan.contre + bilan.abstention;
}

/** Présents au scrutin : tout député ayant une ligne de vote (exprimés + non-votants), par opposition aux absents. */
export function votesPresents(bilan: GroupeVotesBilanDTO): number {
    return votesExprimes(bilan) + bilan.nonVotant;
}

/** Toutes les positions : présents et absents. */
export function totalPositions(bilan: GroupeVotesBilanDTO): number {
    return votesPresents(bilan) + bilan.absent;
}

/**
 * Présents et absents d'un groupe, en nombres ou en parts (%, une décimale).
 * En %, les absents complètent la part des présents à 100 (deux arrondis
 * séparés pourraient donner 99,9 ou 100,1) ; un groupe sans position vaut 0 / 0.
 */
export function presentsAbsents(bilan: GroupeVotesBilanDTO, { enPourcentage = false } = {}): { presents: number; absents: number } {
    const presents = votesPresents(bilan);
    if (!enPourcentage) return { presents, absents: bilan.absent };
    const total = totalPositions(bilan);
    if (total === 0) return { presents: 0, absents: 0 };
    const partPresents = Math.round((presents / total) * 1000) / 10;
    return { presents: partPresents, absents: Math.round((100 - partPresents) * 10) / 10 };
}

/** Groupes rangés comme dans l'hémicycle, de la gauche vers la droite. */
export function sortGroupesVotesBilan(bilans: GroupeVotesBilanDTO[]): GroupeVotesBilanDTO[] {
    return [...bilans].sort((a, b) => compareGroupesGaucheDroite(a.groupeCode, b.groupeCode));
}
