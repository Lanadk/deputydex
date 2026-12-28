import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { isErr } from "@/app/_shared/result-pattern/result";
import { lirePerimetreLegislature, TOUTES_LEGISLATURES } from "@/app/_shared/statistics/perimetre-legislature";
import type { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";
import { assertNever } from "@/app/_shared/utils/assert-never";
import { readId, readNumber, readPositive, readText, type ToolInput } from "@/app/domains/assistant/filters/tool-input.filters";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import type { IStatisticRepository } from "@/app/domains/assistant/repositories/IStatisticRepository";
import type { SourceBook } from "@/app/domains/assistant/source-book";
import { done, refused, type ToolResult } from "@/app/domains/assistant/tool-result";

/** Lignes rendues d'un coup : une courbe par jour en compte des centaines. */
const PAGE_ROWS = 120;

const round = (value: number | string) => (typeof value === "number" ? Math.round(value * 100) / 100 : value);

/** La statistique mise à plat : ses colonnes, puis une ligne par valeur. */
function toRows(data: RawStatData): { columns: string[]; rows: (string | number)[][] } {
    switch (data.shape) {
        case "distribution":
            return { columns: ["libelle", "valeur"], rows: data.items.map(({ label, value }) => [label, round(value)]) };
        case "timeseries":
            return { columns: ["periode", "valeur"], rows: data.points.map(({ label, value }) => [label, round(value)]) };
        case "multi-series":
            return {
                columns: ["serie", "libelle", "valeur"],
                rows: data.series.flatMap(({ name, items }) => items.map(({ label, value }) => [name, label, round(value)])),
            };
        case "points":
            return { columns: ["libelle", "x", "y"], rows: data.points.map(({ label, x, y }) => [label ?? "", round(x), round(y)]) };
        case "scalar":
            return { columns: ["valeur"], rows: [[round(data.value)]] };
        default:
            return assertNever(data);
    }
}

/** Lit une statistique déjà calculée par le site : le modèle n'en recalcule aucune. */
export async function readStatisticUseCase(
    statistics: IStatisticRepository,
    contents: IContentRepository,
    sources: SourceBook,
    input: ToolInput,
): Promise<ToolResult> {
    const wanted = readText(input.statistique);
    const statistic = statistics.list().find(({ id }) => id === wanted);
    if (!statistic) return refused(`Statistique inconnue : « ${wanted} ». Prends un identifiant de la liste.`);

    const legislature = lirePerimetreLegislature(readNumber(input.legislature));
    if (input.legislature !== undefined && !legislature) return refused(`« legislature » attend un numéro ou « ${TOUTES_LEGISLATURES} ».`);
    if (legislature === TOUTES_LEGISLATURES && !statistic.allLegislatures) {
        return refused("Cette statistique se lit une législature à la fois : donne son numéro.");
    }

    const subjectId = input.sujet === undefined ? undefined : readId(input.sujet);
    if (statistic.subject && !subjectId) return refused(`« sujet » est obligatoire : l'identifiant trouvé dans « ${statistic.subject} ».`);
    if (!statistic.subject && input.sujet !== undefined) return refused("Cette statistique porte sur tous : retire « sujet ».");

    let subjectName = subjectId;
    if (statistic.subject === "deputes" && subjectId) {
        const found = await fromRepository(() => contents.findByIds("deputes", [subjectId]));
        if (isErr(found)) return found;
        const [deputy] = found.data;
        if (!deputy) return refused(`Aucun député « ${subjectId} ».`);
        subjectName = `${deputy.firstName} ${deputy.lastName}`;
    }

    const theme = statistic.themed && input.theme !== undefined ? readText(input.theme) : undefined;
    const result = await statistics.read(statistic.id, { legislature, subjectId: subjectId ?? undefined, theme });
    if (isErr(result)) {
        if (result.error === "INVALID_INPUT") return refused("Il manque « legislature » (un numéro), ou sa valeur ne convient pas.");
        if (result.error === "NOT_FOUND") return refused("Rien ne correspond à ce sujet, cette législature ou ce thème.");
        return refused("Statistique en panne. Dis qu'elle est indisponible pour le moment, pas qu'elle n'existe pas.");
    }

    const { columns, rows } = toRows(result.data);
    if (input.depuis_la_fin === true) rows.reverse();
    const start = readPositive(input.a_partir_de, 0);
    const end = start + PAGE_ROWS;
    const id = [statistic.id, theme, legislature, subjectId].filter(Boolean).join(".");
    const period = typeof legislature === "number" ? `${legislature}e législature` : null;
    sources.addPage(id, {
        title: ["Statistique", statistic.title, theme, subjectName, period].filter(Boolean).join(" · "),
        url: statistic.subject ? `${statistic.url}/${subjectId}` : statistic.url,
    });
    return done({
        id,
        titre: statistic.title,
        sujet: subjectName,
        unite: statistic.unit,
        description: statistic.description,
        calcul: statistic.methodology,
        note: result.data.note,
        colonnes: columns,
        lignes: rows.length ? rows.slice(start, end) : "Aucune donnée.",
        nombre_de_lignes: rows.length,
        suite_a_partir_de: end < rows.length ? end : undefined,
    });
}
