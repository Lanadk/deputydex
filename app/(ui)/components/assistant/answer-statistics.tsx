"use client";

import { useState } from "react";
import { STATS_CATALOG } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog";
import { findStatDefinition, supportsContext } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog.helpers";
import type { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import type { ChartDisplayType } from "@/app/(ui)/_shared/statistics/comparator/comparator.types";
import { isContextReady } from "@/app/(ui)/_shared/statistics/context/is-context-ready";
import { StatViewer } from "@/app/(ui)/components/statistics/stat-viewer";
import type { StatFetchParams } from "@/app/_shared/statistics/stat-scope.types";
import type { AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

/** Une réponse peut citer beaucoup de statistiques : les premières suffisent à l'illustrer. */
const MAX_SECTIONS = 3;

function Section({ definition, context }: Readonly<{ definition: StatDefinition; context: StatFetchParams }>) {
    const [displayType, setDisplayType] = useState<ChartDisplayType | null>(null);
    return <StatViewer definition={definition} context={context} displayType={displayType} onDisplayTypeChange={setDisplayType} />;
}

function toSection({ ref, statistic }: AssistantSourceDTO) {
    // Les classements ne sont pas au catalogue : leur source mène à leur page.
    const definition = statistic ? findStatDefinition(STATS_CATALOG, statistic.id) : null;
    if (!statistic || !definition) return [];
    const context: StatFetchParams = {
        entityId: statistic.subjectId,
        filters: { legislature: statistic.legislature, entityLabel: statistic.subjectName },
    };
    const displayable = isContextReady(definition.domain, definition.scope, context) && supportsContext(definition, context);
    return displayable ? [{ ref, definition, context }] : [];
}

/** Les sections du site des statistiques citées par une réponse : le site trace le graphique, pas l'assistant. */
export function AnswerStatistics({ sources }: Readonly<{ sources: AssistantSourceDTO[] }>) {
    const sections = sources.flatMap(toSection).slice(0, MAX_SECTIONS);
    if (sections.length === 0) return null;
    return (
        <section className="assistant-statistics" aria-label="Statistiques citées">
            {sections.map(({ ref, definition, context }) => <Section key={ref} definition={definition} context={context} />)}
        </section>
    );
}
