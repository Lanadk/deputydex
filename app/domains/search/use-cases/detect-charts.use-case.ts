import type { ChartRequestDTO } from "@/app/domains/search/dto/search-result.dto";
import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import type { Token } from "@/app/domains/search/mappers/query-tokens.mapper";
import { CHART_OVERVIEW, CHART_RULES, CHART_WORDS, ChartRule } from "@/app/domains/search/references/query-charts";
import { FILLERS } from "@/app/domains/search/references/query-words";

const MAX_GROUPS = 3;
const MAX_SECTIONS = 3;

/** Les règles que la phrase contient, et les mots qu'elles couvrent. */
function readRules(sentence: string) {
    let remaining = sentence;
    const words = new Set<string>();
    const matches = (rule: ChartRule) => {
        const found = rule.pattern.exec(remaining)?.[0];
        if (!found) return false;
        remaining = remaining.replace(found, "_");
        found.split(" ").forEach((word) => words.add(word));
        return true;
    };
    const rules = CHART_RULES.filter(matches);
    return { rules: rules.length > 0 ? rules : [CHART_OVERVIEW].filter(matches), words };
}

/**
 * Les graphiques qui répondent à la phrase. Seulement quand elle ne dit rien
 * d'autre : « la présence de X » en demande un, « X sur la présence de l'ours »
 * cherche des textes.
 */
export function detectChartsUseCase(
    sentence: string,
    tokens: Token[],
    deputy: DeputyEntity | null,
    groups: GroupEntity[],
): ChartRequestDTO[] {
    const { rules, words } = readRules(sentence);
    const otherSubject = tokens.some(
        ({ used, norm }) => !used && !FILLERS.has(norm) && !CHART_WORDS.has(norm) && !words.has(norm),
    );
    if (rules.length === 0 || otherSubject) return [];

    const sectionsOf = (scope: "deputy" | "group") =>
        [...new Set(rules.flatMap((rule) => rule[scope] ?? []))].slice(0, MAX_SECTIONS);

    if (deputy) {
        const sections = sectionsOf("deputy");
        const name = `${deputy.firstName} ${deputy.lastName}`;
        return sections.length > 0 ? [{ scope: "deputy", id: deputy.id, name, sections }] : [];
    }
    if (groups.length > 0) {
        const sections = sectionsOf("group");
        if (sections.length === 0) return [];
        return groups
            .slice(0, MAX_GROUPS)
            .map((group) => ({ scope: "group", id: group.currentCode, name: group.label, sections }));
    }
    const theme = rules.find((rule) => rule.assembly)?.assembly;
    return theme ? [{ scope: "assembly", id: theme, name: "Assemblée nationale", sections: [] }] : [];
}
