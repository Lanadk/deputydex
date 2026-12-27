import type { DeputeListItemEntity } from "@/app/domains/deputes/entities/depute-list-item.entity";
import type { PersonDTO } from "@/app/domains/search/dto/search-result.dto";
import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import type { AuthorCriterion } from "@/app/domains/search/use-cases/detect-authors.use-case";

type Request = { groups: GroupEntity[]; criteria: AuthorCriterion[] };

/** Les députés en mandat qui remplissent la demande, et la phrase qui les compte. */
export function listDeputiesUseCase(
    sitting: DeputeListItemEntity[],
    lexicon: DeputyEntity[],
    { groups, criteria }: Request,
): { answer: string; people: PersonDTO[] } {
    const known = new Map(lexicon.map((deputy) => [deputy.id, deputy]));
    const codes = new Set(groups.flatMap((group) => group.codes));
    const people = sitting
        .filter((row) => codes.size === 0 || (row.groupe_code !== null && codes.has(row.groupe_code)))
        .filter((row) => {
            const deputy = known.get(row.uid);
            return criteria.every((criterion) => deputy !== undefined && criterion.accepts(deputy));
        })
        .map((row) => ({
            uid: row.uid,
            name: [row.prenom, row.nom].filter(Boolean).join(" "),
            group: row.groupe_code,
            departments: known.get(row.uid)?.departments.join(", ") ?? "",
        }));
    const asked = [
        ...(groups.length > 0 ? [`groupe ${groups.map((group) => group.label).join(", ")}`] : []),
        ...criteria.map((criterion) => criterion.label),
    ];
    const count = `${people.length} député${people.length > 1 ? "s" : ""} en mandat`;
    return { answer: `${count}${asked.length > 0 ? ` : ${asked.join(" · ")}` : ""}.`, people };
}
