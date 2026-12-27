import { ArrowRight } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { SearchHitItem } from "@/app/(ui)/components/search/search-hit-item";
import { SEARCH_KIND_ICONS, SEARCH_KIND_LABELS } from "@/app/(ui)/components/search/search-kinds";
import type { SearchResultDTO } from "@/app/domains/search/dto/search-result.dto";
import { formatNombreFr } from "@/app/_shared/utils/number";

/** Sur « Tout » : les premiers résultats de chaque contenu, puis son onglet. */
export function SearchSections({
    sections,
    onSelect,
}: {
    sections: SearchResultDTO["sections"];
    onSelect: (kind: string) => void;
}) {
    return sections.map(({ kind, total, items }) => {
        const Icon = SEARCH_KIND_ICONS[kind];
        return (
            <section key={kind} className="search-section" aria-label={SEARCH_KIND_LABELS[kind]}>
                <header className="search-section__header">
                    <h2 className="search-section__title">
                        <Icon size={20} aria-hidden="true" />
                        {SEARCH_KIND_LABELS[kind]}
                        <span className="search-kinds__count">{formatNombreFr(total, { max: 0 })}</span>
                    </h2>
                    {total > items.length && (
                        <BareButtonLib className="search-section__more" onClick={() => onSelect(kind)}>
                            Tout voir <ArrowRight size={14} aria-hidden="true" />
                        </BareButtonLib>
                    )}
                </header>
                <ul className="search-section__grid">
                    {items.map((hit) => (
                        <li key={hit.id}>
                            <SearchHitItem hit={hit} />
                        </li>
                    ))}
                </ul>
            </section>
        );
    });
}
