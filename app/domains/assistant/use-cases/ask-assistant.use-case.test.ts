import type { ExchangeEntity } from "@/app/domains/assistant/entities/exchange.entity";
import type { ModelTurn } from "@/app/domains/assistant/entities/model-turn.entity";
import { askAssistantUseCase, MAX_REVISIONS, MAX_TURNS } from "@/app/domains/assistant/use-cases/ask-assistant.use-case";

const usage = { inputTokens: 100, outputTokens: 10, costEuros: 0.25 };
const search: ModelTurn = { kind: "tools", usage, calls: [{ id: "t1", name: "chercher", input: { contenu: "deputes", mots: "Martin" } }] };

const HISTORY: ExchangeEntity[] = [{ question: "Q", answer: "R" }];

function setup(...turns: ModelTurn[]) {
    const next = jest.fn();
    for (const turn of turns) next.mockResolvedValueOnce(turn);
    const revise = jest.fn();
    const open = jest.fn(() => ({ next, revise }));
    const contents = {
        search: jest.fn().mockResolvedValue({ total: 2, items: [{ id: "PA1", firstName: "Ada", lastName: "Martin" }, { id: "PA2", firstName: "Bea", lastName: "Martin" }] }),
        findByIds: jest.fn().mockResolvedValue([]),
        tally: jest.fn(),
    };
    return { next, revise, open, contents, ask: (history = HISTORY) => askAssistantUseCase({ open }, { contents, statistics: { list: () => [], read: jest.fn() } }, { question: "Qui ?", history }, new Date("2026-12-28T10:00:00Z")) };
}

it("répond avec les seules sources citées, et compte ce qui est consommé", async () => {
    const { ask, next, open } = setup(search, { kind: "answer", text: "C'est Bea Martin [PA2], pas Ada [PA1, PA2] [PA9] [1] [sic].", usage });

    expect(await ask()).toEqual({
        success: true,
        data: {
            status: "answered",
            text: "C'est Bea Martin [1], pas Ada [2, 1] [sic].",
            memory: "C'est Bea Martin [PA2], pas Ada [PA1, PA2] [sic].",
            sources: [
                { ref: 1, origin: "Député", title: "Bea Martin", detail: "", excerpt: null, url: "/deputes/PA2" },
                { ref: 2, origin: "Député", title: "Ada Martin", detail: "", excerpt: null, url: "/deputes/PA1" },
            ],
            figures: [],
            cards: [],
            mentions: { names: [{ name: "Bea Martin", url: "/deputes/PA2", groupCode: null }], groupPages: {} },
            unverifiedNumbers: [],
            usage: { inputTokens: 200, outputTokens: 20, searches: 1, documents: 2, costEuros: 0.5 },
        },
    });
    expect(open).toHaveBeenCalledWith(expect.objectContaining({ question: "Qui ?", history: [{ question: "Q", answer: "R" }] }));
    expect(next).toHaveBeenLastCalledWith([expect.objectContaining({ id: "t1", failed: false })]);
});

it("garde la réponse quand les noms ne peuvent pas être lus", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const { ask, contents } = setup({ kind: "answer", text: "C'est Bea Martin.", usage });
    contents.search.mockRejectedValue(new Error("down"));

    expect(await ask()).toMatchObject({ data: { status: "answered", mentions: { names: [], groupPages: {} } } });
});

it("signale un nombre absent des données lues et de la question", async () => {
    const answer: ModelTurn = { kind: "answer", text: "En 2026, 340 députés, dont 57 absents.", usage };
    const { ask, contents, revise } = setup(search, answer);
    revise.mockResolvedValue(answer);
    contents.search.mockResolvedValue({ total: 340, items: [] });

    expect(await ask()).toMatchObject({ data: { unverifiedNumbers: ["57"] } });
});

describe("suite d'une conversation", () => {
    const history: ExchangeEntity[] = [{ question: "Q", answer: "Il défend le nucléaire [3798690], avec 172 interventions.", unverified: [] }];
    const again: ModelTurn = { kind: "answer", text: "Il le défend [3798690] : 172 interventions (3798690).", usage };

    function withSpeech() {
        const run = setup(again);
        run.contents.findByIds.mockImplementation(async (kind: string) => (kind === "debats" ? [{ id: "3798690", title: "Article 3", author: "Ada Martin", groupCodes: ["EPR"] }] : []));
        return run;
    }

    it("rappelle au modèle ses sources, qu'il peut citer de nouveau", async () => {
        const { ask, open, revise } = withSpeech();

        expect(await ask(history)).toMatchObject({ data: { sources: [{ title: "Article 3" }], unverifiedNumbers: [], usage: { documents: 0 } } });
        expect(open).toHaveBeenCalledWith(expect.objectContaining({ context: expect.stringContaining("- [3798690], contenu « debats » : Article 3 · Ada Martin · EPR") }));
        expect(revise).not.toHaveBeenCalled();
    });

    it("signale encore un nombre qui était déjà à vérifier", async () => {
        const { ask, revise } = withSpeech();
        revise.mockResolvedValue(again);

        expect(await ask(history.map((exchange) => ({ ...exchange, unverified: ["172"] })))).toMatchObject({ data: { unverifiedNumbers: ["172"] } });
    });

    it("répond sans rappel quand les sources ne peuvent pas être relues", async () => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        const { ask, open, contents, revise } = setup(again);
        revise.mockResolvedValue(again);
        contents.findByIds.mockRejectedValue(new Error("down"));

        expect(await ask(history)).toMatchObject({ data: { status: "answered", sources: [] } });
        expect(open).toHaveBeenCalledWith(expect.objectContaining({ context: "" }));
    });
});

describe("relecture", () => {
    const ranking: ModelTurn = { kind: "answer", text: "Bea Martin est la plus active.", usage };

    it("fait reprendre une seule fois un classement tiré d'un échantillon", async () => {
        const { ask, revise } = setup(search, ranking);
        revise.mockResolvedValue({ kind: "answer", text: "Bea Martin est intervenue.", usage });

        expect(await ask()).toMatchObject({ data: { status: "answered", text: "Bea Martin est intervenue.", usage: { costEuros: 0.75 } } });
        expect(revise).toHaveBeenCalledTimes(1);
        expect(revise).toHaveBeenCalledWith(expect.stringContaining("compter"));
    });

    it.each([[["EPR"], 0], [["SOC"], MAX_REVISIONS]])("retient les groupes cherchés (%j)", async (groupes, times) => {
        const silent: ModelTurn = { kind: "answer", text: "Je n'ai pas de déclaration de {{groupe EPR}}.", usage };
        const { ask, revise } = setup({ ...search, calls: [{ id: "t1", name: "chercher", input: { contenu: "debats", groupes } }] }, silent);
        revise.mockResolvedValue(silent);

        await ask();

        expect(revise).toHaveBeenCalledTimes(times);
    });

    it("fait corriger un nom qu'aucun document ne donne", async () => {
        const { ask, revise } = setup(search, { kind: "answer", text: "Bea Roy est intervenue.", usage });
        revise.mockResolvedValue({ kind: "answer", text: "Bea Martin est intervenue.", usage });

        expect(await ask()).toMatchObject({ data: { text: "Bea Martin est intervenue." } });
        expect(revise).toHaveBeenCalledWith(expect.stringContaining("Bea Roy"));
    });

    it("garde la première réponse si la reprise n'aboutit pas", async () => {
        const { ask, revise } = setup(search, ranking);
        revise.mockResolvedValue({ kind: "stopped", reason: "too-long", usage });

        expect(await ask()).toMatchObject({ data: { status: "answered", text: "Bea Martin est la plus active." } });
    });

    it("laisse les outils servir à la reprise", async () => {
        const { ask, next, revise } = setup(search, ranking, { kind: "answer", text: "Vérifié.", usage });
        revise.mockResolvedValue(search);

        expect(await ask()).toMatchObject({ data: { text: "Vérifié." } });
        expect(next).toHaveBeenLastCalledWith([expect.objectContaining({ id: "t1" })]);
    });
});

it("ne donne pas de prix quand celui d'un appel est inconnu", async () => {
    const { ask } = setup({ ...search, usage: { ...usage, costEuros: null } }, { kind: "answer", text: "Oui.", usage });

    expect(await ask()).toMatchObject({ data: { usage: { costEuros: null } } });
});

it("s'arrête après un nombre d'allers-retours limité", async () => {
    const { ask, next } = setup();
    next.mockResolvedValue(search);

    expect(await ask()).toMatchObject({ data: { status: "incomplete" } });
    expect(next).toHaveBeenCalledTimes(MAX_TURNS);
    const told = next.mock.calls.map(([answers]) => JSON.stringify(answers).includes("dernière recherche"));
    expect(told.indexOf(true)).toBe(MAX_TURNS - 1);
});

it.each([["refusal", "refused"], ["too-long", "incomplete"]] as const)("dit pourquoi il n'y a pas de réponse (%s)", async (reason, status) => {
    expect(await setup({ kind: "stopped", reason, usage }).ask()).toMatchObject({ data: { status, sources: [] } });
});

it("rend DB_ERROR quand le moteur ou le modèle est en panne", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const engine = setup(search);
    engine.contents.search.mockRejectedValue(new Error("down"));
    const model = setup();
    model.next.mockRejectedValue(new Error("down"));

    expect(await engine.ask()).toEqual({ success: false, error: "DB_ERROR" });
    expect(await model.ask()).toEqual({ success: false, error: "DB_ERROR" });
});
