import { isErr, ok, type Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import type { ContentEntity, ContentKind, ContentTally } from "@/app/domains/assistant/entities/content.entity";
import { asInput, readFilters, readNumber, readText, type ToolInput } from "@/app/domains/assistant/filters/tool-input.filters";
import { CONTENT_KINDS, type Grouping } from "@/app/domains/assistant/references/content-kinds";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import type { SourceBook } from "@/app/domains/assistant/source-book";
import { done, refused, type ToolResult } from "@/app/domains/assistant/tool-result";

const MAX_EXPRESSIONS = 12;
const MAX_LINES = 20;
/** Documents relus par expression pour ne compter qu'une fois celui qui en contient plusieurs. */
const UNION_LIMIT = 20_000;

const valuesOf = (item: ContentEntity, field: string): string[] => {
    const value = item[field];
    const values: unknown[] = Array.isArray(value) ? value : [value];
    return [...new Set(values.filter((one) => one !== null && one !== undefined && one !== "").map(String))];
};

function tallyItems(items: ContentEntity[], field: string | undefined): ContentTally {
    const counts = new Map<string, number>();
    if (field) for (const item of items) for (const value of valuesOf(item, field)) counts.set(value, (counts.get(value) ?? 0) + 1);
    return { total: items.length, counts: [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count) };
}

type Counted = ContentTally & { byExpression?: Record<string, number> };

/** Un document qui contient plusieurs des expressions compte une fois. `null` : une expression trop fréquente. */
async function countUnion(repository: IContentRepository, kind: ContentKind, expressions: string[], filters: string[], field?: string): Promise<Result<Counted | null, "DB_ERROR">> {
    const fields = ["id", ...(field ? [field] : [])];
    const pages = await fromRepository(() =>
        Promise.all(expressions.map((phrase) => repository.search(kind, { words: "", phrase, filters, sort: [], offset: 0, limit: UNION_LIMIT, fields }))),
    );
    if (isErr(pages)) return pages;
    if (pages.data.some(({ total }) => total > UNION_LIMIT)) return ok(null);
    const items = new Map(pages.data.flatMap((page) => page.items.map((item) => [item.id, item])));
    const byExpression = Object.fromEntries(expressions.map((phrase, index) => [phrase, pages.data[index]?.total ?? 0]));
    return ok({ ...tallyItems([...items.values()], field), byExpression });
}

/** Les lignes du comptage, avec un nom à la place d'un identifiant. */
async function nameLines(repository: IContentRepository, sources: SourceBook, kind: ContentKind, grouping: Grouping, filters: string[], counts: ContentTally["counts"]): Promise<Record<string, unknown>[]> {
    const { field, names } = grouping;
    if (!names) return counts.map(({ value, count }) => ({ valeur: value, nombre: count }));

    const found = new Map((await repository.findByIds(names, counts.map(({ value }) => value))).map((item) => [item.id, item]));
    return Promise.all(counts.map(async ({ value: id, count }) => {
        const item = found.get(id);
        if (item) {
            sources.add(names, item);
            return { id, nom: names === "deputes" ? `${item.firstName} ${item.lastName}` : item.title, groupe_actuel: item.currentGroup, nombre: count };
        }
        // Un ministre parle ou dépose sans être au référentiel des députés : son nom est sur ses documents.
        const signed = field === "actorUids"
            ? (await repository.search(kind, { words: "", phrase: "", filters: [...filters, `actorUids = ${JSON.stringify(id)}`], sort: [], offset: 0, limit: 1, fields: ["id", "author"] })).items[0]
            : undefined;
        return { id, nom: signed?.author, note: names === "deputes" ? "absent de la liste des députés (ministre, par exemple)" : undefined, nombre: count };
    }));
}

const readExpressions = (value: unknown): string[] =>
    [...new Set((Array.isArray(value) ? value : [value]).map((one) => readText(one).replaceAll('"', " ").trim()).filter(Boolean))];

const listed = (value: unknown) => (Array.isArray(value) ? value.join(", ") : readText(value));

/** Compte tous les documents d'une recherche, et les range : qui, quel groupe, quelle année… */
export async function countContentUseCase(repository: IContentRepository, sources: SourceBook, kind: ContentKind, input: ToolInput): Promise<ToolResult> {
    const rule = CONTENT_KINDS[kind];
    const { filters: asked, problems } = readFilters(kind, input);
    const by = readText(input.par);
    const grouping = Object.hasOwn(rule.groupings, by) ? rule.groupings[by] : undefined;
    if (by && !grouping) problems.push(`« par » vaut pour « ${kind} » : ${Object.keys(rule.groupings).join(", ") || "rien"}.`);
    const expressions = readExpressions(input.expressions);
    if (expressions.length > MAX_EXPRESSIONS) problems.push(`${MAX_EXPRESSIONS} expressions au plus.`);
    if (problems.length) return refused(...problems);

    const filters = [...asked, ...(rule.countFilters ?? [])];
    const counted: Result<Counted | null, "DB_ERROR"> = expressions.length > 1
        ? await countUnion(repository, kind, expressions, filters, grouping?.field)
        : await fromRepository(() => repository.tally(kind, { phrase: expressions[0] ?? "", filters, field: grouping?.field }));
    if (isErr(counted)) return counted;
    if (!counted.data) return refused("Une des expressions est trop fréquente pour être réunie aux autres : compte-la seule, ou restreins la période.");
    const { total, counts, byExpression } = counted.data;

    const lines = grouping ? await fromRepository(() => nameLines(repository, sources, kind, grouping, filters, counts.slice(0, MAX_LINES))) : undefined;
    if (lines && isErr(lines)) return lines;

    const legislature = readNumber(input.legislature);
    const period = typeof legislature === "number" ? `${legislature}e législature` : "toutes les législatures disponibles";
    const id = `comptage-${sources.size() + 1}`;
    sources.addPage(id, {
        origin: "Comptage",
        title: `${rule.label} : ${total} au total`,
        detail: [expressions.map((phrase) => `« ${phrase} »`).join(", "), listed(input.groupes), Object.values(asInput(input.avec)).flat().join(", "), listed(input.depuis) && `depuis ${listed(input.depuis)}`, listed(input.jusqu_au) && `jusqu'au ${listed(input.jusqu_au)}`, period].filter(Boolean).join(" · "),
        url: null,
    });
    return done({
        id,
        contenu: rule.label,
        legislature: period,
        total,
        documents_par_expression: byExpression,
        par: by || undefined,
        lignes: lines?.data,
        valeurs_differentes: grouping ? counts.length : undefined,
        a_savoir: rule.countNote,
    });
}