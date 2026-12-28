import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { countContentUseCase } from "@/app/domains/assistant/use-cases/count-content.use-case";
import type { ContentKind } from "@/app/domains/assistant/entities/content.entity";

const ADA = { id: "PA1", firstName: "Ada", lastName: "Martin", currentGroup: "SOC" };

function setup() {
    const repository: jest.Mocked<IContentRepository> = {
        search: jest.fn().mockResolvedValue({ total: 0, items: [] }),
        findByIds: jest.fn().mockResolvedValue([ADA]),
        tally: jest.fn().mockResolvedValue({ total: 0, counts: [] }),
    };
    const sources = createSourceBook();
    const count = async (kind: ContentKind, input: Record<string, unknown>) => {
        const result = await countContentUseCase(repository, sources, kind, input);
        return result.success ? result.data : result.error;
    };
    return { repository, sources, count };
}

const question = (id: string, ...actorUids: string[]): ContentEntity => ({ id, actorUids });

it("range tous les documents par député, et nomme aussi qui n'est pas député", async () => {
    const { count, repository } = setup();
    repository.tally.mockResolvedValue({ total: 30, counts: [{ value: "PA1", count: 19 }, { value: "PA9", count: 11 }] });
    repository.search.mockResolvedValue({ total: 1, items: [{ id: "Q1", author: "Cleo Roy" }] });

    const result = await count("questions", { expressions: ["bien-être animal"], par: "depute", legislature: 17 });

    expect(result).toMatchObject({
        failed: false,
        content: {
            legislature: "17e législature", total: 30, valeurs_differentes: 2,
            lignes: [{ id: "PA1", nom: "Ada Martin", nombre: 19 }, { id: "PA9", nom: "Cleo Roy", nombre: 11, note: expect.stringContaining("ministre") }],
        },
    });
    expect(repository.tally).toHaveBeenCalledWith("questions", { phrase: "bien-être animal", filters: ["legislature = 17"], field: "actorUids" });
});

it("ne compte qu'une fois un document qui contient plusieurs expressions", async () => {
    const { count, repository } = setup();
    repository.search
        .mockResolvedValueOnce({ total: 2, items: [question("Q1", "PA1"), question("Q2", "PA2")] })
        .mockResolvedValueOnce({ total: 2, items: [question("Q1", "PA1"), question("Q3", "PA1")] });

    expect(await count("questions", { expressions: ["corrida", "abattoir"], par: "depute" })).toMatchObject({
        content: { total: 3, documents_par_expression: { corrida: 2, abattoir: 2 }, lignes: [{ id: "PA1", nombre: 2 }, { id: "PA2", nombre: 1 }] },
    });
});

it("compte les scrutins où chaque groupe a voté pour, sans nom à chercher", async () => {
    const { count, repository } = setup();
    repository.tally.mockResolvedValue({ total: 23, counts: [{ value: "GDR", count: 17 }] });

    expect(await count("scrutins", { expressions: ["motion de censure"], par: "groupe_pour" })).toMatchObject({
        content: { total: 23, lignes: [{ valeur: "GDR", nombre: 17 }] },
    });
    expect(repository.findByIds).not.toHaveBeenCalled();
});

it("restreint à la valeur d'un critère", async () => {
    const { count, repository } = setup();

    await count("amendements", { par: "groupe", avec: { sort: "adopted" } });

    expect(repository.tally).toHaveBeenCalledWith("amendements", { phrase: "", filters: ['result IN ["adopted"]'], field: "groupCodes" });
});

it("écarte des débats les paroles de qui préside la séance", async () => {
    const { count, repository } = setup();

    await count("debats", { expressions: "corrida" });

    expect(repository.tally).toHaveBeenCalledWith("debats", { phrase: "corrida", filters: ["isChair = false"], field: undefined });
});

it("se cite comme une source, avec ce qui a été compté", async () => {
    const { count, repository, sources } = setup();
    repository.tally.mockResolvedValue({ total: 30, counts: [] });
    await count("questions", { expressions: ["corrida"], groupes: ["SOC"], legislature: 17 });

    expect(sources.number("30 questions [comptage-1].").sources).toEqual([
        expect.objectContaining({ ref: 1, origin: "Comptage", title: "Question : 30 au total", detail: "« corrida » · SOC · 17e législature", url: null }),
    ]);
});

it.each([
    ["un regroupement inconnu", { par: "couleur" }],
    ["un critère inconnu", { avec: { couleur: "bleu" } }],
    ["trop d'expressions", { expressions: Array.from({ length: 13 }, (_, index) => `mot ${index}`) }],
])("explique au modèle %s sans interroger le moteur", async (_, input) => {
    const { count, repository } = setup();

    expect(await count("questions", input)).toMatchObject({ failed: true });
    expect(repository.tally).not.toHaveBeenCalled();
    expect(repository.search).not.toHaveBeenCalled();
});

it("refuse de réunir une expression trop fréquente plutôt que de donner un total tronqué", async () => {
    const { count, repository } = setup();
    repository.search.mockResolvedValue({ total: 50_000, items: [] });

    expect(await count("debats", { expressions: ["loi", "corrida"] })).toMatchObject({ failed: true });
});

it("rend DB_ERROR quand le moteur est en panne", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const { count, repository } = setup();
    repository.tally.mockRejectedValue(new Error("down"));

    expect(await count("questions", { par: "depute" })).toBe("DB_ERROR");
});