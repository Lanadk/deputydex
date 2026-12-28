import type { ContentEntity } from "@/app/domains/assistant/entities/content.entity";
import type { IContentRepository } from "@/app/domains/assistant/repositories/IContentRepository";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { runToolUseCase } from "@/app/domains/assistant/use-cases/run-tool.use-case";

const speech = (id: string, text: string, order = 5): ContentEntity => ({
    id, text, order, title: "Loi", author: "Ada Martin", sittingUid: "CR1", date: 1_735_689_600, url: "/debats/seance/17/CR1",
});

const BALLOT: ContentEntity = {
    id: "V1", title: "Loi", forUids: ["PA1"], againstUids: [], abstentionUids: ["PA2"], delegationUids: ["PA1"], nonVoters: [{ uid: "PA3", cause: "PSE" }],
    forGroups: ["SOC"],
    groupVotes: [
        { code: "NI-17", position: null, members: 9, votesFor: 0, votesAgainst: 0, abstentions: 0, nonVoters: 1, uids: ["PA3"] },
        { code: "SOC", position: "pour", members: 66, votesFor: 1, votesAgainst: 0, abstentions: 0, nonVoters: 0, uids: ["PA1"] },
    ],
};
const VOTES = {
    "NI-17": "Aucun vote (0 pour, 0 contre, 0 abstention, 1 non-votant ; 9 membres)",
    SOC: "Pour (1 pour, 0 contre, 0 abstention, 0 non-votant ; 66 membres)",
};

function setup(items: ContentEntity[] = [], total = items.length) {
    const repository: jest.Mocked<IContentRepository> = {
        search: jest.fn().mockResolvedValue({ total, items }),
        findByIds: jest.fn().mockResolvedValue(items),
        tally: jest.fn().mockResolvedValue({ total, counts: [] }),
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

    it("donne la position des groupes et celle des députés demandés", async () => {
        const { run } = setup([BALLOT]);

        const result = await run("chercher", { contenu: "scrutins", deputes: ["PA1"], meme_vote: ["PA3", "PA4"] });

        expect(result).toMatchObject({
            content: { resultats: [{ votes_des_groupes: VOTES, votes_des_deputes_demandes: { PA1: "pour", PA3: "non-votant", PA4: "n'a pas voté" }, forUids: "1 députés" }] },
        });
        expect(JSON.stringify(result)).not.toContain("groupVotes");
    });

    it("dit qu'une page de résultats est un échantillon, et qu'un extrait est coupé", async () => {
        const result = await setup([speech("1", "loup ".repeat(300)), speech("2", "loup")], 40).run("chercher", { contenu: "debats", mots: "loup" });

        expect(result).toMatchObject({ content: { echantillon: expect.stringContaining("compter"), resultats: [{ extrait_partiel: true }, { extrait_partiel: undefined }] } });
    });

    it("fait nommer un orateur sans groupe", async () => {
        const { run } = setup([speech("1", "Oui."), { ...speech("2", "Non."), groupCodes: ["SOC"] }]);

        expect(await run("chercher", { contenu: "debats" })).toMatchObject({ content: { resultats: [{ sans_groupe: expect.stringContaining("ministre") }, { sans_groupe: undefined }] } });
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

    it("dit qu'un document n'existe dans aucun contenu", async () => {
        expect(await setup().run("lire", { contenu: "debats", id: "9" })).toMatchObject({ failed: true, content: { erreurs: [expect.stringContaining("aucun contenu")] } });
    });

    it("dit dans quel contenu se trouve un document cherché au mauvais endroit", async () => {
        const { run, repository } = setup();
        repository.findByIds.mockImplementation(async (kind) => (kind === "debats" ? [speech("3798690", "Bravo")] : []));

        expect(await run("lire", { contenu: "amendements", id: "3798690" })).toMatchObject({ failed: true, content: { erreurs: [expect.stringContaining("« debats »")] } });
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

    it("nomme les votants d'un scrutin, par groupe", async () => {
        const { run, repository } = setup();
        repository.findByIds
            .mockResolvedValueOnce([BALLOT])
            .mockResolvedValueOnce([{ id: "PA1", firstName: "Ada", lastName: "Martin" }]);

        expect(await run("suivre", { contenu: "scrutins", id: "V1", lien: "votes" })).toMatchObject({
            content: {
                votes_des_groupes: VOTES,
                pour: { nombre: 1, deputes: { SOC: ["Ada Martin (PA1), par délégation"] } },
                contre: { nombre: 0 },
                abstention: { deputes: { "groupe inconnu": ["PA2"] } },
                non_votants: ["PA3 : préside la séance"],
            },
        });
    });

    it.each([
        ["votes", "debats"],
        ["dossier", "debats"],
    ])("dit qu'un lien n'existe pas (%s de %s)", async (lien, contenu) => {
        expect(await setup([speech("1", "Bravo")]).run("suivre", { contenu, id: "1", lien })).toMatchObject({ failed: true });
    });
});

it("compte les documents demandés", async () => {
    expect(await setup([], 12).run("compter", { contenu: "questions" })).toMatchObject({ failed: false, content: { total: 12 } });
});

it.each([["chercher", {}], ["effacer", { contenu: "debats" }], ["chiffrer", {}], ["lire", { contenu: "debats", id: "a b" }], ["lire", null]])(
    "refuse un appel mal formé (%s %j)",
    async (name, input) => {
        expect(await setup().run(name, input)).toMatchObject({ failed: true });
    },
);
