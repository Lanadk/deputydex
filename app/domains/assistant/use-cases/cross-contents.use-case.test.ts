import type { ContentEntity, ContentKind, ContentQuery } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { crossContentsUseCase } from "@/app/domains/assistant/use-cases/cross-contents.use-case";

const EXPRESSIONS = ["réacteurs nucléaires", "parc nucléaire", "EPR2"];
const DOCUMENTS: Partial<Record<ContentKind, ContentEntity[]>> = {
    debats: [
        { id: "D1", groupCodes: ["EPR"], author: "Ada Martin", text: "Le parc nucléaire." },
        { id: "D2", groupCodes: ["EPR"], author: "Bea Roy", text: "Le parc nucléaire et ses réacteurs nucléaires." },
        { id: "D3", groupCodes: ["EPR"], author: "Cy Noir", text: "Le parc nucléaire sert la dissuasion." },
    ],
    amendements: [
        { id: "A1", groupCodes: ["RN"], text: "Construire des EPR2.", resultLabel: "Rejeté" },
        { id: "A2", groupCodes: ["RN"], text: "Construire des EPR2.", resultLabel: "Tombé" },
    ],
    dossiers: [{ id: "DL1", dossierUid: "DL1", title: "Programmation énergétique" }],
    scrutins: [{ id: "V1", dossierUid: "DL1", title: "l'ensemble de la proposition de loi", category: "rejeté", forUids: ["PA1"] }],
};

function setup() {
    const matches = (item: ContentEntity, { filters, phrase }: Pick<ContentQuery, "filters" | "phrase">) =>
        `${String(item.title)} ${String(item.text)}`.includes(phrase)
        && filters.every((filter) => !filter.includes("groupCodes") || (item.groupCodes as string[]).some((code) => filter.includes(`"${code}"`)));
    const repository: jest.Mocked<IContentRepository> = {
        search: jest.fn(async (kind, query) => {
            const items = (DOCUMENTS[kind] ?? []).filter((item) => matches(item, query));
            return { total: items.length, items };
        }),
        findByIds: jest.fn(),
        tally: jest.fn(async (_, { field }) => ({
            total: 4,
            counts: field === "groupCodes" ? [{ value: "EPR", count: 3 }, { value: "RN", count: 2 }, { value: "SOC", count: 1 }] : field ? [{ value: "DL1", count: 2 }] : [],
        })),
    };
    const run = async (input: Record<string, unknown>) => {
        const result = await crossContentsUseCase(repository, createSourceBook(), { expressions: EXPRESSIONS, legislature: 17, ...input });
        return result.success ? result.data : result.error;
    };
    return { repository, run };
}

it("cherche chaque groupe dans tous les contenus, et dit ceux dont rien n'est trouvé", async () => {
    expect(await setup().run({ sauf: ["dissuasion"] })).toMatchObject({
        failed: false,
        content: {
            cherches: ["EPR", "RN", "SOC"],
            // Le plus précis d'abord ; l'autre sens du mot et les copies sont écartés.
            propos: { EPR: { debats: [{ id: "D2" }, { id: "D1" }] }, RN: { amendements: [{ id: "A1", sort: "Rejeté" }] } },
            sans_resultat: ["SOC"],
        },
    });
});

it("trouve les votes par les textes dont parlent les amendements", async () => {
    expect(await setup().run({ deputes: ["PA1"] })).toMatchObject({
        content: {
            cherches: ["PA1"],
            textes_du_sujet: [{ dossier: "DL1", amendements_sur_le_sujet: "au moins 2 sur 4", votes_sur_l_ensemble: [{ id: "V1", resultat: "rejeté", votes_des_deputes_demandes: { PA1: "pour" } }] }],
        },
    });
});

it("écarte un texte où le sujet est à peine cité", async () => {
    const { run, repository } = setup();
    repository.tally.mockImplementation(async (_, { field }) => ({ total: 14_000, counts: field ? [{ value: "DL1", count: 37 }] : [] }));

    expect(await run({ groupes: ["RN"] })).toMatchObject({ content: { textes_du_sujet: [] } });
});

it("ne cherche que les groupes demandés", async () => {
    expect(await setup().run({ groupes: ["RN"] })).toMatchObject({ content: { cherches: ["RN"] } });
});

it.each([
    ["un sujet mal cerné", { expressions: ["nucléaire"] }],
    ["une législature absente", { legislature: undefined }],
    ["un filtre invalide", { depuis: "hier" }],
])("refuse %s, sans interroger le moteur", async (_, input) => {
    const { run, repository } = setup();

    expect(await run(input)).toMatchObject({ failed: true });
    expect(repository.search).not.toHaveBeenCalled();
});

it("rend DB_ERROR quand le moteur est en panne", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const { run, repository } = setup();
    repository.search.mockRejectedValue(new Error("down"));

    expect(await run({})).toBe("DB_ERROR");
});