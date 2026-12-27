import type { ChartRequestDTO } from "@/app/domains/search/dto/search-result.dto";
import { toTokens } from "@/app/domains/search/mappers/query-tokens.mapper";
import { CHART_CATALOG, ChartEntry, ChartScope } from "@/app/domains/search/references/chart-catalog";

/** Mots qui ne distinguent aucun graphique d'un autre. */
const IGNORED = new Set(
    (
        "le la les l de du des d un une en et a au aux par pour sur dans selon son sa ses leur qui que quel quelle " +
        "quels quelles est sont il elle on ce cette avec montre moi affiche voir donne graphique graphe courbe " +
        "diagramme depute deputee deputes deputees e es chaque legislature combien a t ont pose posee posees"
    ).split(" "),
);

/** Au plus autant de blocs quand plusieurs répondent aussi bien. */
const MAX_CHARTS = 2;

const stem = (word: string) => {
    const singular = word.length > 3 ? word.replace(/[sx]$/, "") : word;
    return singular.length > 4 ? singular.replace(/(?<!e)e+$/, "") : singular;
};

const isWord = (word: string) => !IGNORED.has(word) && !/^\d+(?:e|eme)?$/.test(word);

/** Sur la fiche d'un groupe, « groupe » ne distingue rien non plus. */
const distinctive = (scope: ChartScope, words: string[]): Set<string> =>
    new Set(
        words
            .filter(isWord)
            .map(stem)
            .filter((word) => scope !== "group" || word !== stem("groupe")),
    );

const wordsOf = (scope: ChartScope, text: string) =>
    distinctive(
        scope,
        toTokens(text).map(({ norm }) => norm),
    );

const INDEX = CHART_CATALOG.map((entry) => ({
    entry,
    title: wordsOf(entry[0], entry[4]),
    all: wordsOf(entry[0], `${entry[4]} ${entry[5]}`),
}));

const ARTICLES_ONLY = new Set(["le", "la", "les", "l", "de", "du", "des", "d"]);

/** Un seul mot restant ne suffit que si la phrase n'ajoute que des articles au titre : « a voté » n'en est pas un. */
function saysOnly(words: string[], title: string): boolean {
    const written = new Set(toTokens(title).map(({ norm }) => norm));
    return words.every((word) => written.has(word) || ARTICLES_ONLY.has(word));
}

export type ChartTarget = { scope: ChartScope; id: string; name: string };

/**
 * Le bloc du site dont le titre dit ce que demande la phrase.
 * `exactOnly` : la phrase est ce titre, mot pour mot.
 */
export function findChartUseCase(words: string[], target: ChartTarget | null, exactOnly: boolean): ChartRequestDTO[] {
    const scope = target?.scope ?? "assembly";
    const asked = [...distinctive(scope, words)];
    if (asked.length === 0) return [];

    const scored = INDEX.filter(({ entry }) => entry[0] === scope).flatMap(({ entry, title, all }) => {
        const inTitle = asked.filter((word) => title.has(word)).length;
        const exact = inTitle === asked.length && inTitle === title.size;
        if (exact && (asked.length > 1 || saysOnly(words, entry[4]))) return [{ entry, score: 2 }];
        const covered = asked.length > 1 && inTitle > 0 && asked.every((word) => all.has(word));
        if (exactOnly || !covered) return [];
        return [{ entry, score: inTitle / (title.size + asked.length - inTitle) }];
    });
    const best = Math.max(...scored.map(({ score }) => score), 0);

    // Un bloc porte parfois deux titres : il n'est demandé qu'une fois.
    const blocks = new Map(
        scored.filter(({ score }) => score === best).map(({ entry }) => [entry.slice(0, 4).join(":"), entry]),
    );

    return [...blocks.values()].slice(0, MAX_CHARTS).map((entry) => toRequest(entry, target));
}

function toRequest([, theme, section, block, title]: ChartEntry, target: ChartTarget | null): ChartRequestDTO {
    return {
        scope: target?.scope ?? "assembly",
        id: target?.id ?? theme,
        name: target?.name ?? title,
        sections: [section],
        ...(block && { block }),
    };
}
