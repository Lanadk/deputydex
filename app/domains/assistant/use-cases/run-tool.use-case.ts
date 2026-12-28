import { isErr } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import type { ToolCall } from "@/app/domains/assistant/entities/model-turn.entity";
import { describeGroupVotes, nonVotersOf, positionOf, votersByGroup } from "@/app/domains/assistant/ballot-votes";
import { asInput, askedDeputies, readFilters, readId, readKind, readPositive, readText, ToolInput } from "@/app/domains/assistant/filters/tool-input.filters";
import { countPhrase, excerpt } from "@/app/domains/assistant/phrase-count";
import { CONTENT_KINDS } from "@/app/domains/assistant/references/content-kinds";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import type { IStatisticRepository } from "@/app/domains/assistant/repositories/IStatisticRepository";
import { isoDay, SourceBook } from "@/app/domains/assistant/source-book";
import { done, refused, type ToolResult } from "@/app/domains/assistant/tool-result";
import { countContentUseCase } from "@/app/domains/assistant/use-cases/count-content.use-case";
import { crossContentsUseCase } from "@/app/domains/assistant/use-cases/cross-contents.use-case";
import { locateDocumentsUseCase } from "@/app/domains/assistant/use-cases/locate-documents.use-case";
import { readStatisticUseCase } from "@/app/domains/assistant/use-cases/read-statistic.use-case";

const PAGE_SIZE = 10;
/** Au-delà, les textes trouvés ne sont pas relus : le total vient du moteur seul. */
const REREAD_LIMIT = 1000;
const READ_LENGTH = 8000;
/** Une intervention tient souvent dedans : elle n'est alors plus à lire. */
const EXCERPT_LENGTH = 700;
const CONTEXT_SIZE = 6;
const LINKED_SIZE = 10;

const textOf = (item: ContentEntity) => (typeof item.text === "string" ? item.text : "");
const uidsOf = (item: ContentEntity, field: string) => (Array.isArray(item[field]) ? (item[field] as string[]) : []);
const equals = (field: string, value: string) => `${field} = ${JSON.stringify(value)}`;

/** Listes de centaines d'identifiants : seul leur nombre est donné, `suivre` les nomme. */
const LONG_LISTS = ["forUids", "againstUids", "abstentionUids", "delegationUids", "nonVoters", "cosignerUids", "presentUids"];

const NO_GROUP = "Aucun groupe dans les données, souvent un ministre : nomme l'orateur, sans lui prêter de groupe.";

/** Inutiles au modèle, ou rendus autrement. */
const HIDDEN = ["text", "url", "date", "year", "type", "aliases", "groupVotes", "forGroups", "againstGroups", "abstentionGroups"];

/** Un document sans son texte, ses champs vides ni ses longues listes. */
function describe(kind: ContentKind, item: ContentEntity, sources: SourceBook): Record<string, unknown> {
    sources.add(kind, item);
    const fields = Object.entries(item).filter(
        ([key, value]) => !HIDDEN.includes(key) && value !== null && value !== "" && !(Array.isArray(value) && !value.length),
    );
    return {
        date: isoDay(item.date) ?? undefined,
        ...Object.fromEntries(
            fields.map(([key, value]) => (LONG_LISTS.includes(key) && Array.isArray(value) ? [key, `${value.length} députés`] : [key, value])),
        ),
        votes_des_groupes: describeGroupVotes(item),
        sans_groupe: kind === "debats" && !uidsOf(item, "groupCodes").length ? NO_GROUP : undefined,
    };
}

async function searchContent(repository: IContentRepository, sources: SourceBook, kind: ContentKind, input: ToolInput): Promise<ToolResult> {
    const { filters, problems } = readFilters(kind, input);
    if (problems.length) return refused(...problems);

    const words = readText(input.mots);
    const phrase = readText(input.expression).replaceAll('"', " ").trim();
    const page = readPositive(input.page, 1);
    const rule = CONTENT_KINDS[kind];
    const sort = rule.dated && input.tri === "recent" ? ["date:desc"] : rule.dated && input.tri === "ancien" ? ["date:asc"] : [];
    const query = { words, phrase, filters, sort };

    const found = await fromRepository(() => repository.search(kind, { ...query, offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }));
    if (isErr(found)) return found;
    const { total, items } = found.data;

    let count: Record<string, unknown> = { total };
    if (phrase && rule.countable) {
        count = { total, verified: false };
        if (total <= REREAD_LIMIT) {
            const all = await fromRepository(() => repository.search(kind, { ...query, offset: 0, limit: REREAD_LIMIT }));
            if (isErr(all)) return all;
            const said = all.data.items.map((item) => countPhrase(textOf(item), phrase)).filter((times) => times > 0);
            count = { total: said.length, fois: said.reduce((sum, times) => sum + times, 0), verified: true };
        }
    }
    const deputies = rule.voted ? askedDeputies(input) : [];
    const votesOf = (item: ContentEntity) =>
        deputies.length ? { votes_des_deputes_demandes: Object.fromEntries(deputies.map((uid) => [uid, positionOf(item, uid)])) } : {};
    const shown = phrase && rule.countable ? items.filter((item) => countPhrase(textOf(item), phrase) > 0) : items;
    return done({
        ...count,
        echantillon: total > PAGE_SIZE ? "Ces résultats sont un échantillon. Pour savoir qui, quel groupe, quand ou combien : « compter »." : undefined,
        page,
        pages: Math.ceil(total / PAGE_SIZE),
        resultats: shown.map((item) => {
            const extract = excerpt(textOf(item), phrase || words, EXCERPT_LENGTH);
            sources.show(item.id, extract);
            return { ...describe(kind, item, sources), ...votesOf(item), extrait: extract || undefined, extrait_partiel: textOf(item).length > EXCERPT_LENGTH || undefined };
        }),
    });
}

async function readContent(sources: SourceBook, kind: ContentKind, item: ContentEntity, input: ToolInput): Promise<ToolResult> {
    const text = textOf(item);
    const start = typeof input.a_partir_de === "number" ? Math.max(0, Math.trunc(input.a_partir_de)) : 0;
    const end = start + READ_LENGTH;
    const part = text.slice(start, end);
    sources.show(item.id, part);
    return done({
        ...describe(kind, item, sources),
        texte: part || "Aucun texte dans les données.",
        longueur: text.length,
        suite_a_partir_de: end < text.length ? end : undefined,
    });
}

async function readContext(repository: IContentRepository, sources: SourceBook, item: ContentEntity): Promise<ToolResult> {
    const order = Number(item.order);
    const around = [equals("sittingUid", String(item.sittingUid)), `order >= ${order - CONTEXT_SIZE}`, `order <= ${order + CONTEXT_SIZE}`];
    const found = await fromRepository(() =>
        repository.search("debats", { words: "", phrase: "", filters: around, sort: ["order:asc"], offset: 0, limit: 2 * CONTEXT_SIZE + 1 }),
    );
    if (isErr(found)) return found;
    const spoken = (near: ContentEntity) => textOf(near).slice(0, 1500);
    for (const near of found.data.items) {
        sources.add("debats", near);
        sources.show(near.id, spoken(near));
    }
    return done({
        interventions: found.data.items.map((near) => ({
            id: near.id,
            legislature: near.legislature,
            orateur: near.author,
            groupes: near.groupCodes,
            preside: near.isChair,
            demandee: near.id === item.id || undefined,
            texte: spoken(near),
        })),
    });
}

async function listLinked(
    repository: IContentRepository,
    sources: SourceBook,
    kinds: ContentKind[],
    filterOf: (kind: ContentKind) => string,
): Promise<ToolResult> {
    const found = await Promise.all(
        kinds.map((kind) =>
            fromRepository(() =>
                repository.search(kind, { words: "", phrase: "", filters: [filterOf(kind)], sort: ["date:desc"], offset: 0, limit: LINKED_SIZE }),
            ),
        ),
    );
    const linked: Record<string, unknown> = {};
    for (const [index, kind] of kinds.entries()) {
        const page = found[index];
        if (!page) continue;
        if (isErr(page)) return page;
        linked[kind] = { total: page.data.total, plus_recents: page.data.items.map((item) => describe(kind, item, sources)) };
    }
    return done(linked);
}

async function readVotes(repository: IContentRepository, sources: SourceBook, item: ContentEntity): Promise<ToolResult> {
    const positions = { pour: uidsOf(item, "forUids"), contre: uidsOf(item, "againstUids"), abstention: uidsOf(item, "abstentionUids") };
    const nonVoters = nonVotersOf(item);
    const everyone = [...Object.values(positions).flat(), ...nonVoters.map(({ uid }) => uid)];
    const deputies = await fromRepository(() => repository.findByIds("deputes", everyone));
    if (isErr(deputies)) return deputies;
    const names = new Map(deputies.data.map((deputy) => [deputy.id, `${deputy.firstName} ${deputy.lastName} (${deputy.id})`]));
    const nameOf = (uid: string) => names.get(uid) ?? uid;
    const delegated = new Set(uidsOf(item, "delegationUids"));
    sources.add("scrutins", item);
    return done({
        id: item.id,
        legislature: item.legislature,
        votes_des_groupes: describeGroupVotes(item),
        ...Object.fromEntries(
            Object.entries(positions).map(([position, uids]) => [position, {
                nombre: uids.length,
                deputes: votersByGroup(item, uids, (uid) => `${nameOf(uid)}${delegated.has(uid) ? ", par délégation" : ""}`),
            }]),
        ),
        non_votants: nonVoters.map(({ uid, cause }) => `${nameOf(uid)} : ${cause}`),
    });
}

async function follow(repository: IContentRepository, sources: SourceBook, kind: ContentKind, item: ContentEntity, link: unknown): Promise<ToolResult> {
    if (link === "contexte" && kind === "debats") return readContext(repository, sources, item);
    if (link === "seance" && kind === "debats") {
        return listLinked(repository, sources, ["reunions"], () => equals("sittingUid", String(item.sittingUid)));
    }
    if (link === "votes" && kind === "scrutins") return readVotes(repository, sources, item);
    if (link === "dossier") {
        const dossier = readId(item.dossierUid);
        if (!dossier) return refused(`Aucun dossier n'est rattaché à ce document (« ${kind} »).`);
        return listLinked(repository, sources, ["dossiers", "scrutins", "amendements", "reunions"], (linked) =>
            equals(CONTENT_KINDS[linked].dossier ?? "dossierUid", dossier),
        );
    }
    return refused(`Le lien « ${String(link)} » n'existe pas pour « ${kind} ».`);
}

/** Un mauvais contenu n'est pas un document inexistant : le modèle en conclurait que sa source est fausse. */
async function refuseMissing(repository: IContentRepository, kind: ContentKind, id: string): Promise<ToolResult> {
    const located = await locateDocumentsUseCase(repository, [id]);
    if (isErr(located)) return located;
    const [other] = located.data;
    return refused(
        other
            ? `Le document « ${id} » existe, mais dans « ${other.kind} », pas dans « ${kind} ». Redemande-le avec « contenu » : « ${other.kind} ».`
            : `Aucun document « ${id} », dans aucun contenu.`,
    );
}

export interface ToolRepositories {
    contents: IContentRepository;
    statistics: IStatisticRepository;
}

/**
 * Exécute un outil demandé par le modèle. Un paramètre invalide n'est pas une
 * panne : le modèle reçoit l'explication et corrige.
 */
export async function runToolUseCase({ contents: repository, statistics }: ToolRepositories, sources: SourceBook, call: ToolCall): Promise<ToolResult> {
    const input = asInput(call.input);
    if (call.name === "chiffrer") return readStatisticUseCase(statistics, repository, sources, input);
    if (call.name === "croiser") return crossContentsUseCase(repository, sources, input);
    const kind = readKind(input.contenu);
    if (!kind) return refused("« contenu » est absent ou inconnu.");
    if (call.name === "compter") return countContentUseCase(repository, sources, kind, input);
    if (call.name === "chercher") return searchContent(repository, sources, kind, input);
    if (call.name !== "lire" && call.name !== "suivre") return refused(`Outil inconnu : ${call.name}.`);

    const id = readId(input.id);
    if (!id) return refused("« id » est absent ou invalide.");
    const found = await fromRepository(() => repository.findByIds(kind, [id]));
    if (isErr(found)) return found;
    const [item] = found.data;
    if (!item) return refuseMissing(repository, kind, id);
    return call.name === "lire" ? readContent(sources, kind, item, input) : follow(repository, sources, kind, item, input.lien);
}
