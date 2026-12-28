import { toISODateOnly } from "@/app/_shared/utils/date";
import { interventionPath } from "@/app/domains/debats/intervention-path";
import { TYPE_QUESTION_LABELS, TYPES_QUESTION } from "@/app/domains/questions/question-type";
import { HIGHLIGHT_END, HIGHLIGHT_START } from "@/app/domains/search/constants/search.constants";
import { SearchHitDTO, TextSegmentDTO } from "@/app/domains/search/dto/search-hit.dto";
import { SearchHitEntity, VotePosition } from "@/app/domains/search/entities/search-hit.entity";

/** Découpe un texte marqué en passages trouvés et non trouvés. */
export function toTextSegments(marked: string): TextSegmentDTO[] {
    return marked.split(HIGHLIGHT_START).flatMap((part, index) => {
        // Avant la première marque : rien n'est surligné.
        const end = index === 0 ? -1 : part.indexOf(HIGHLIGHT_END);
        const segments =
            end < 0
                ? [{ text: part, match: index > 0 }]
                : [
                      { text: part.slice(0, end), match: true },
                      { text: part.slice(end + 1), match: false },
                  ];
        return segments.filter((segment) => segment.text !== "");
    });
}

const RESULT_LABELS: Record<string, string> = {
    adopted: "Adopté",
    rejected: "Rejeté",
    withdrawn: "Retiré",
    lapsed: "Tombé",
    unsupported: "Non soutenu",
    inadmissible: "Irrecevable",
    pending: "En attente",
};

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function badgeOf({ kind, category, results }: SearchHitEntity): string | null {
    if (kind === "amendments") return results.map((result) => RESULT_LABELS[result] ?? result).join(", ") || null;
    const type = kind === "questions" ? TYPES_QUESTION.find((candidate) => candidate === category) : undefined;
    if (type) return TYPE_QUESTION_LABELS[type];
    return category && capitalized(category);
}

const POSITION_LABELS: Record<VotePosition, string> = {
    for: "A voté pour",
    against: "A voté contre",
    abstention: "S'est abstenu",
};

const POSITION_WORDS: Record<VotePosition, string> = { for: "pour", against: "contre", abstention: "abstention" };

/** À deux, chaque vote est précédé du nom de son auteur. */
function positionsOf({ position, companionPosition }: SearchHitEntity, names: [string, string] | null) {
    if (!names) return position ? [{ value: position, label: POSITION_LABELS[position] }] : [];
    return [position, companionPosition].flatMap((value, index) =>
        value ? [{ value, label: `${names[index]} : ${POSITION_WORDS[value]}` }] : [],
    );
}

function toneOf({ kind, category }: SearchHitEntity) {
    if (kind !== "ballots") return null;
    if (category === "adopté") return "success";
    return category === "rejeté" ? "danger" : null;
}

function detailsOf({ answered, copies }: SearchHitEntity): string[] {
    return [
        answered === null ? null : answered ? "Avec réponse" : "Sans réponse",
        copies !== null && copies > 1 ? `Déposé ${copies} fois` : null,
    ].filter((detail) => detail !== null);
}

export function mapEntityToSearchHitDTO(entity: SearchHitEntity, names: [string, string] | null = null): SearchHitDTO {
    return {
        id: entity.id,
        kind: entity.kind,
        title: toTextSegments(entity.title),
        excerpt: toTextSegments(entity.excerpt),
        badge: badgeOf(entity),
        author: entity.author,
        groupCode: entity.groupCodes[0] ?? null,
        legislature: entity.legislature,
        date: toISODateOnly(entity.date === null ? null : new Date(entity.date * 1000)),
        details: detailsOf(entity),
        url: entity.kind === "speeches" ? interventionPath(entity.id) : entity.url,
        votes: entity.votes,
        positions: positionsOf(entity, names),
        tone: toneOf(entity),
    };
}
