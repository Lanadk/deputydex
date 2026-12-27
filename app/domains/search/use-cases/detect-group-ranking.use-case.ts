import type { Token } from "@/app/domains/search/mappers/query-tokens.mapper";
import { DEPUTY_COMPARISON, DEPUTY_RANKINGS } from "@/app/domains/search/references/query-deputy-rankings";
import {
    COMPARISON_WORDS,
    GROUP_COMPARISON,
    GROUP_RANKINGS,
    GroupRanking,
} from "@/app/domains/search/references/query-group-rankings";
import { FILLERS } from "@/app/domains/search/references/query-words";

/** Le sujet de la comparaison, quand la phrase ne parle de rien d'autre. */
function subjectOf(rankings: GroupRanking[], sentence: string, tokens: Token[]): GroupRanking | null {
    const found = rankings.find(({ pattern }) => pattern.test(sentence));
    if (!found) return null;
    const words = new Set(found.pattern.exec(sentence)?.[0].split(" "));
    // « quel groupe parle le plus des loups » cherche des textes sur les loups.
    const otherSubject = tokens.some(
        ({ used, norm }) => !used && !FILLERS.has(norm) && !COMPARISON_WORDS.has(norm) && !words.has(norm),
    );
    return otherSubject ? null : found;
}

/** « quel groupe est le plus… » */
export function detectGroupRankingUseCase(sentence: string, tokens: Token[]): GroupRanking | null {
    const { subject, superlative, people } = GROUP_COMPARISON;
    if (!subject.test(sentence) || !superlative.test(sentence) || people.test(sentence)) return null;
    return subjectOf(GROUP_RANKINGS, sentence, tokens);
}

/** « le député le plus… » */
export function detectDeputyRankingUseCase(sentence: string, tokens: Token[]): GroupRanking | null {
    const { subject, superlative } = DEPUTY_COMPARISON;
    if (!subject.test(sentence) || !superlative.test(sentence)) return null;
    return subjectOf(DEPUTY_RANKINGS, sentence, tokens);
}
