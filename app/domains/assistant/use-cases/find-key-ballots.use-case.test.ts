import type { ContentEntity, ContentKind } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { findKeyBallotsUseCase } from "@/app/domains/assistant/use-cases/find-key-ballots.use-case";

const DAY = "2025-06-18";
const date = Date.parse(DAY) / 1000;
const amendment = (number: string, author: string, text = "Le parc nucléaire... Relancer le parc nucléaire."): ContentEntity => ({ id: `A${number}`, number, author, resultDay: DAY, text, rationaleAt: 21 });
const ballot = (id: string, title: string, votesFor: number): ContentEntity => ({ id, title, date, votesFor, votesAgainst: 10, abstentions: 0 });

function setup(amendments: ContentEntity[], ballots: ContentEntity[]) {
    const documents: Partial<Record<ContentKind, ContentEntity[]>> = { amendements: amendments, scrutins: ballots };
    const repository: jest.Mocked<IContentRepository> = {
        search: jest.fn().mockImplementation(async (kind: ContentKind) => ({ total: 0, items: documents[kind] ?? [] })),
        findByIds: jest.fn(async (kind, ids) => (documents[kind] ?? []).filter(({ id }) => ids.includes(id))),
        tally: jest.fn(),
    };
    return () => findKeyBallotsUseCase(repository, { expressions: ["parc nucléaire"], except: ["dissuasion"], filters: [], count: 2 });
}

it("relie un vote à son amendement, les plus suivis d'abord, avec l'exposé des motifs", async () => {
    const find = setup(
        [amendment("5", "Bea Roy"), amendment("503", "Ada Martin"), amendment("7", "Cy Noir")],
        [ballot("V1", "l'amendement n° 5 de Mme Roy à l'article 3", 20), ballot("V2", "l'amendement n° 503 de Mme Martin et les amendements identiques suivants", 160), ballot("V3", "l'amendement n° 7 de M. Noir", 5)],
    );

    const found = await find();

    expect(found.map(({ ballot: { id }, amendment: { id: amendmentId } }) => [id, amendmentId])).toEqual([["V2", "A503"], ["V1", "A5"]]);
    expect(found[0]?.rationale).toBe("Relancer le parc nucléaire.");
});

it.each([
    ["un autre auteur", "l'amendement n° 5 de M. Noir à l'article 3"],
    ["un autre numéro", "l'amendement n° 55 de Mme Roy à l'article 3"],
    ["un sous-amendement", "le sous-amendement n° 5 de Mme Roy à l'amendement n° 503"],
    ["l'ensemble du texte", "l'ensemble de la proposition de loi"],
])("ne relie pas %s", async (_, title) => {
    expect(await setup([amendment("5", "Bea Roy")], [ballot("V1", title, 20)])()).toEqual([]);
});

it("écarte un amendement qui parle de l'autre sens du mot", async () => {
    const find = setup([amendment("5", "Bea Roy", "Le parc nucléaire, ce parc nucléaire de la dissuasion.")], [ballot("V1", "l'amendement n° 5 de Mme Roy", 20)]);

    expect(await find()).toEqual([]);
});

it("écarte un amendement qui cite le sujet en passant", async () => {
    const find = setup([amendment("5", "Bea Roy", "Les barrages, comme le parc nucléaire, sont utiles.")], [ballot("V1", "l'amendement n° 5 de Mme Roy", 20)]);

    expect(await find()).toEqual([]);
});

it("ne lit aucun scrutin quand aucun amendement n'a été examiné", async () => {
    expect(await setup([{ id: "A1", number: "1", author: "Ada Martin" }], [])()).toEqual([]);
});