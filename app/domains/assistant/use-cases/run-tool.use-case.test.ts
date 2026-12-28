import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { runToolUseCase } from "@/app/domains/assistant/use-cases/run-tool.use-case";

const speech = (id: string, text: string, order = 5): ContentEntity => ({
    id, text, order, title: "Loi", author: "Ada Martin", sittingUid: "CR1", date: 1_735_689_600, url: "/debats/seance/17/CR1",
});

function setup(items: ContentEntity[] = [], total = items.length) {
    const repository: jest.Mocked<IContentRepository> = {
        search: jest.fn().mockResolvedValue({ total, items }),
        findByIds: jest.fn().mockResolvedValue(items),
    };
    const sources = createSourceBook();
    const run = async (name: string, input: unknown) => {
        const result = await runToolUseCase({ contents: repository, statistics: { list: () => [], read: jest.fn() } }, sources, { id: "t1", name, input });
        return result.success ? result.data : result.error;
    };
    return { repository, sources, run };
}

describe("chercher", () => {
    it("relit les textes trouvés avant d'annoncer un nombre", async () => {
        const { run } = setup([speech("1", "Saint-glinglin, saint glinglin !"), speech("2", "La glinglin du saint")]);

        const result = await run("chercher", { contenu: "debats", expression: "saint glinglin" });

        expect(result).toMatchObject({ failed: false, content: { total: 1, fois: 2, verified: true, resultats: [{ id: "1", date: "2025-01-01" }] } });
    });

    it("prévient quand il y a trop de textes à relire", async () => {
        const { run, repository } = setup([speech("1", "Très bien !")], 5000);

        expect(await run("chercher", { contenu: "debats", expression: "très bien" })).toMatchObject({ content: { total: 5000, verified: false } });
        expect(repository.search).toHaveBeenCalledTimes(1);
    });

    it("explique un filtre impossible au modèle sans interroger le moteur", async () => {
        const { run, repository } = setup();

        expect(await run("chercher", { contenu: "scrutins", groupes: ["RN"] })).toMatchObject({ failed: true });
        expect(repository.search).not.toHaveBeenCalled();
    });

    it("rend DB_ERROR quand le moteur est en panne", async () => {
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        const { run, repository } = setup();
        repository.search.mockRejectedValue(new Error("down"));

        expect(await run("chercher", { contenu: "debats", mots: "loup" })).toBe("DB_ERROR");
    });
});

describe("lire", () => {
    it("rend un long texte par parties", async () => {
        const { run } = setup([speech("1", "a".repeat(9000))]);

        expect(await run("lire", { contenu: "debats", id: "1" })).toMatchObject({ content: { longueur: 9000, suite_a_partir_de: 8000 } });
        expect(await run("lire", { contenu: "debats", id: "1", a_partir_de: 8000 })).toMatchObject({ content: { texte: "a".repeat(1000), suite_a_partir_de: undefined } });
    });

    it("ne montre en extrait qu'un passage donné au modèle", async () => {
        const { run, sources } = setup([speech("D1", `${"a ".repeat(4000)}Le nucléaire garantit notre souveraineté.`)]);
        const excerptOf = () => sources.number("Il défend le nucléaire et la souveraineté [D1].").sources[0]?.excerpt;

        await run("lire", { contenu: "debats", id: "D1" });
        expect(excerptOf()).toBeNull();

        await run("lire", { contenu: "debats", id: "D1", a_partir_de: 8000 });
        expect(excerptOf()).toBe("Le nucléaire garantit notre souveraineté.");
    });

    it("dit qu'un document n'existe pas", async () => {
        expect(await setup().run("lire", { contenu: "debats", id: "9" })).toMatchObject({ failed: true });
    });
});

describe("suivre", () => {
    it("lit la séance autour d'une intervention", async () => {
        const { run, repository } = setup([speech("1", "Bravo", 50)]);

        await run("suivre", { contenu: "debats", id: "1", lien: "contexte" });

        expect(repository.search).toHaveBeenCalledWith("debats", expect.objectContaining({
            filters: ['sittingUid = "CR1"', "order >= 44", "order <= 56"], sort: ["order:asc"],
        }));
    });

    it("nomme les votants d'un scrutin", async () => {
        const { run, repository } = setup();
        repository.findByIds
            .mockResolvedValueOnce([{ id: "V1", title: "Loi", forUids: ["PA1"], againstUids: [], abstentionUids: ["PA2"] }])
            .mockResolvedValueOnce([{ id: "PA1", firstName: "Ada", lastName: "Martin" }]);

        expect(await run("suivre", { contenu: "scrutins", id: "V1", lien: "votes" })).toMatchObject({
            content: { pour: { nombre: 1, deputes: ["Ada Martin (PA1)"] }, contre: { nombre: 0 }, abstention: { deputes: ["PA2"] } },
        });
    });

    it.each([
        ["votes", "debats"],
        ["dossier", "debats"],
    ])("dit qu'un lien n'existe pas (%s de %s)", async (lien, contenu) => {
        expect(await setup([speech("1", "Bravo")]).run("suivre", { contenu, id: "1", lien })).toMatchObject({ failed: true });
    });
});

it.each([["chercher", {}], ["effacer", { contenu: "debats" }], ["chiffrer", {}], ["lire", { contenu: "debats", id: "a b" }], ["lire", null]])(
    "refuse un appel mal formé (%s %j)",
    async (name, input) => {
        expect(await setup().run(name, input)).toMatchObject({ failed: true });
    },
);
