import { toISODateOnly } from "@/app/_shared/utils/date";
import { HIGHLIGHT_END, HIGHLIGHT_START } from "@/app/domains/search/constants/search.constants";
import { SearchHitDTO, TextSegmentDTO } from "@/app/domains/search/dto/search-hit.dto";
import { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";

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

export function mapEntityToSearchHitDTO(entity: SearchHitEntity): SearchHitDTO {
    return {
        id: entity.id,
        type: entity.type,
        title: toTextSegments(entity.title),
        excerpt: toTextSegments(entity.excerpt),
        category: entity.category,
        author: entity.author,
        groupCode: entity.groupCodes[0] ?? null,
        legislature: entity.legislature,
        date: toISODateOnly(entity.date === null ? null : new Date(entity.date * 1000)),
        answered: entity.answered,
        url: entity.url,
    };
}
