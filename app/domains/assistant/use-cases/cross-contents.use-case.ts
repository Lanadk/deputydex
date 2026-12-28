import { isErr } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { describeGroupVotes, positionOf } from "@/app/domains/assistant/ballot-votes";
import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import { askedDeputies, readFilters, readTexts, type ToolInput } from "@/app/domains/assistant/filters/tool-input.filters";
import { countPhrase, excerpt } from "@/app/domains/assistant/phrase-count";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { isoDay, type SourceBook } from "@/app/domains/assistant/source-book";
import { done, refused, type ToolResult } from "@/app/domains/assistant/tool-result";
import { findKeyBallotsUseCase, type KeyBallot } from "@/app/domains/assistant/use-cases/find-key-ballots.use-case";

/** Un seul mot cerne mal un sujet : « nucléaire » mêle les centrales et la dissuasion. */
export const MIN_EXPRESSIONS = 3;
const MAX_EXPRESSIONS = 12;
/** Les contenus où quelqu'un prend position avec ses mots. */
const SPOKEN_KINDS = ["debats", "amendements", "questions"] as const satisfies ContentKind[];
/** Relus par expression, avant d'écarter ceux qui parlent d'autre chose. */
const READ_PER_EXPRESSION = 20;
const EXCERPT_LENGTH = 600;
/** Extraits par contenu : moins quand toute l'Assemblée est comparée. */
const FEW_SPEAKERS = 3;
const EXTRACTS = { few: 6, many: 2 };
const MAX_BALLOTS = 10;
const CANDIDATE_BILLS = 10;
const MAX_BILLS = 4;
const BALLOTS_PER_BILL = 3;
const KEY_BALLOTS_PER_BILL = 3;
/** Part des amendements d'un texte qui parlent du sujet : un budget en cite des centaines sans porter dessus. */
const MIN_SHARE = 0.02;

const textOf = (item: ContentEntity) => (typeof item.text === "string" ? item.text : "");
const equals = (field: string, value: string) => `${field} = ${JSON.stringify(value)}`;
const byDateDesc = (a: ContentEntity, b: ContentEntity) => Number(b.date ?? 0) - Number(a.date ?? 0);

interface Subject {
    expressions: string[];
    /** Un document qui contient l'une d'elles parle d'autre chose. */
    except: string[];
}

const mentions = (item: ContentEntity, phrases: string[]) => {
    const text = `${String(item.title ?? "")} ${textOf(item)}`;
    return phrases.filter((phrase) => countPhrase(text, phrase) > 0);
};

/** Les documents du sujet, une fois chacun : d'abord ceux qui en emploient le plus d'expressions. */
async function findOnSubject(repository: IContentRepository, kind: ContentKind, { expressions, except }: Subject, filters: string[]): Promise<ContentEntity[]> {
    const pages = await Promise.all(
        expressions.map((phrase) => repository.search(kind, { words: "", phrase, filters, sort: [], offset: 0, limit: READ_PER_EXPRESSION })),
    );
    const items = new Map(pages.flatMap((page) => page.items).map((item) => [item.id, item]));
    const kept = [...items.values()].filter((item) => !mentions(item, except).length);
    // Une interruption dit rarement une position : elle passe après les vraies prises de parole.
    const weight = (item: ContentEntity) => mentions(item, expressions).length - (item.isInterruption ? expressions.length : 0);
    return kept.map((item) => ({ item, weight: weight(item) })).sort((a, b) => b.weight - a.weight).map(({ item }) => item);
}

/** Un même amendement est souvent déposé plusieurs fois, au mot près. */
function withoutCopies(items: ContentEntity[]): ContentEntity[] {
    const seen = new Set<string>();
    return items.filter((item) => {
        const start = textOf(item).slice(0, 300);
        if (start && seen.has(start)) return false;
        seen.add(start);
        return true;
    });
}

function describeExtract(kind: ContentKind, item: ContentEntity, { expressions }: Subject, sources: SourceBook) {
    const text = textOf(item);
    const extract = excerpt(text, mentions(item, expressions)[0] ?? "", EXCERPT_LENGTH);
    sources.add(kind, item);
    sources.show(item.id, extract);
    return {
        id: item.id,
        date: isoDay(item.date) ?? undefined,
        auteur: item.author,
        groupes: item.groupCodes,
        titre: item.title,
        sort: item.resultLabel ?? undefined,
        plusieurs_orateurs: item.isExchange || undefined,
        extrait: extract,
        extrait_partiel: text.length > EXCERPT_LENGTH || undefined,
    };
}

function describeBallot(item: ContentEntity, deputies: string[], sources: SourceBook) {
    sources.add("scrutins", item);
    return {
        id: item.id,
        date: isoDay(item.date) ?? undefined,
        titre: item.title,
        resultat: item.category,
        votes_des_groupes: describeGroupVotes(item),
        votes_des_deputes_demandes: deputies.length ? Object.fromEntries(deputies.map((uid) => [uid, positionOf(item, uid)])) : undefined,
    };
}

function describeKeyBallot({ ballot, amendment, rationale }: KeyBallot, deputies: string[], sources: SourceBook) {
    sources.add("amendements", amendment);
    sources.show(amendment.id, rationale);
    return {
        ...describeBallot(ballot, deputies, sources),
        amendement: { id: amendment.id, auteur: amendment.author, groupes: amendment.groupCodes, expose: rationale },
    };
}

/**
 * Le titre d'un scrutin dit rarement son sujet (« l'amendement n° 503 à l'article 3 »). On part donc des
 * amendements qui en parlent : les textes dont ils forment la plus grande part, les votes sur ces amendements,
 * puis ceux sur l'ensemble.
 */
async function findBills(repository: IContentRepository, { expressions, except }: Subject, filters: string[], deputies: string[], sources: SourceBook) {
    const tallies = await Promise.all(expressions.map((phrase) => repository.tally("amendements", { phrase, filters, field: "dossierUid" })));
    const hits = new Map<string, number>();
    // Le plus grand des comptes, pas leur somme : un amendement contient souvent plusieurs expressions.
    for (const { value, count } of tallies.flatMap(({ counts }) => counts)) hits.set(value, Math.max(hits.get(value) ?? 0, count));
    const candidates = [...hits].sort((a, b) => b[1] - a[1]).slice(0, CANDIDATE_BILLS);
    const weighed = await Promise.all(candidates.map(async ([uid, count]) => {
        const { total } = await repository.tally("amendements", { phrase: "", filters: [equals("dossierUid", uid)] });
        return { uid, count, total, weight: total ? (count * count) / total : 0 };
    }));
    const chosen = weighed.filter(({ count, total }) => count >= MIN_SHARE * total).sort((a, b) => b.weight - a.weight).slice(0, MAX_BILLS);
    return Promise.all(chosen.map(async ({ uid, count, total }) => {
        const [bills, ballots, keyBallots] = await Promise.all([
            repository.search("dossiers", { words: "", phrase: "", filters: [equals("dossierUid", uid)], sort: [], offset: 0, limit: 1 }),
            repository.search("scrutins", { words: "", phrase: "l'ensemble", filters: [equals("dossierUid", uid)], sort: ["date:desc"], offset: 0, limit: BALLOTS_PER_BILL }),
            findKeyBallotsUseCase(repository, { expressions, except, filters: [...filters, equals("dossierUid", uid)], count: KEY_BALLOTS_PER_BILL }),
        ]);
        const [bill] = bills.items;
        if (bill) sources.add("dossiers", bill);
        return {
            dossier: bill?.id ?? uid,
            titre: bill?.title,
            amendements_sur_le_sujet: `au moins ${count} sur ${total}`,
            votes_cles: keyBallots.map((key) => describeKeyBallot(key, deputies, sources)),
            votes_sur_l_ensemble: ballots.items.map((item) => describeBallot(item, deputies, sources)),
        };
    }));
}

/** Tous les groupes de la période, y compris ceux qui n'ont rien dit du sujet. */
async function readSpeakers(repository: IContentRepository, period: ToolInput, groups: string[], deputies: string[]): Promise<{ code: string; input: ToolInput }[]> {
    if (deputies.length) return deputies.map((uid) => ({ code: uid, input: { ...period, deputes: [uid] } }));
    const codes = groups.length
        ? groups
        : (await repository.tally("debats", { phrase: "", filters: readFilters("debats", period).filters, field: "groupCodes" })).counts.map(({ value }) => value);
    return codes.map((code) => ({ code, input: { ...period, groupes: [code] } }));
}

/** Ce que chaque groupe ou député a dit, proposé et voté sur un sujet, dans tous les contenus à la fois. */
export async function crossContentsUseCase(repository: IContentRepository, sources: SourceBook, input: ToolInput): Promise<ToolResult> {
    const period: ToolInput = { legislature: input.legislature, depuis: input.depuis, jusqu_au: input.jusqu_au };
    const subject: Subject = { expressions: readTexts(input.expressions), except: readTexts(input.sauf) };
    const deputies = askedDeputies({ deputes: input.deputes });
    const { problems } = readFilters("debats", { ...period, deputes: input.deputes, groupes: input.groupes });
    if (subject.expressions.length < MIN_EXPRESSIONS || subject.expressions.length > MAX_EXPRESSIONS) {
        problems.push(`« expressions » en attend de ${MIN_EXPRESSIONS} à ${MAX_EXPRESSIONS}, précises : termes techniques, cas concrets, singulier et pluriel. Un mot seul à plusieurs sens mêle les sujets.`);
    }
    if (input.legislature === undefined) problems.push("« legislature » est obligatoire.");
    if (problems.length) return refused(...problems);

    const found = await fromRepository(async () => {
        const speakers = await readSpeakers(repository, period, readTexts(input.groupes), deputies);
        const count = speakers.length <= FEW_SPEAKERS ? EXTRACTS.few : EXTRACTS.many;
        const said: Record<string, Record<string, unknown[]>> = {};
        for (const kind of SPOKEN_KINDS) {
            const lists = await Promise.all(speakers.map((speaker) => findOnSubject(repository, kind, subject, readFilters(kind, speaker.input).filters)));
            for (const [index, { code }] of speakers.entries()) {
                const items = withoutCopies(lists[index] ?? []).slice(0, count);
                if (items.length) (said[code] ??= {})[kind] = items.map((item) => describeExtract(kind, item, subject, sources));
            }
        }
        const [ballots, bills] = await Promise.all([
            findOnSubject(repository, "scrutins", subject, readFilters("scrutins", period).filters),
            findBills(repository, subject, readFilters("amendements", period).filters, deputies, sources),
        ]);
        return { codes: speakers.map(({ code }) => code), said, bills, ballots: ballots.sort(byDateDesc).slice(0, MAX_BALLOTS).map((item) => describeBallot(item, deputies, sources)) };
    });
    if (isErr(found)) return found;
    const { codes, said, bills, ballots } = found.data;
    return done({
        cherches: codes,
        contenus_croises: [...SPOKEN_KINDS, "scrutins", "dossiers"],
        propos: said,
        sans_resultat: codes.filter((code) => !said[code]),
        scrutins_au_titre_du_sujet: ballots,
        textes_du_sujet: bills,
        a_savoir: "Des extraits choisis, pas un comptage. Le vote sur l'ensemble d'un texte porte sur tout le texte, pas sur le seul sujet : « votes_cles », sur les amendements qui en parlent, en dit plus. Voter contre un amendement précis n'est pas refuser le sujet : confronte ce vote aux propos. « sans_resultat » : essaie d'autres expressions avant de conclure.",
    });
}
