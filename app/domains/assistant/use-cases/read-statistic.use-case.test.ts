import { err, ok } from "@/app/_shared/result-pattern/result";
import type { StatisticEntity } from "@/app/domains/assistant/entities/statistic.entity";
import { createSourceBook } from "@/app/domains/assistant/source-book";
import { readStatisticUseCase } from "@/app/domains/assistant/use-cases/read-statistic.use-case";

const LIST: StatisticEntity[] = [
    { id: "groupes.effectifs", title: "Effectifs par groupe", methodology: "Membres en fin de période.", unit: "membres", allLegislatures: false, url: "/statistics" },
    { id: "acteurs.presence", title: "Taux de présence", methodology: "Jours présents ÷ attendus.", subject: "deputes", section: "presence-mois", allLegislatures: true, url: "/deputes" },
    { id: "scrutins.participation", title: "Participation", methodology: "Par mois.", allLegislatures: true, everyLegislature: true, url: "/statistics" },
    { id: "classement.deputes", title: "Classement", methodology: "Score.", themed: true, allLegislatures: false, url: "/classement" },
];

function setup() {
    const statistics = { list: () => LIST, read: jest.fn().mockResolvedValue(ok({ shape: "distribution", items: [{ label: "RN", value: 122.456 }] })) };
    const contents = { search: jest.fn(), tally: jest.fn(), findByIds: jest.fn().mockResolvedValue([{ id: "PA1", firstName: "Ada", lastName: "Martin" }]) };
    const sources = createSourceBook();
    const read = async (input: Record<string, unknown>) => {
        const result = await readStatisticUseCase(statistics, contents, sources, input);
        return result.success ? result.data : result.error;
    };
    return { statistics, contents, sources, read };
}

it("rend les valeurs avec leur unité et leur calcul, et une source citable", async () => {
    const { read, sources } = setup();

    expect(await read({ statistique: "groupes.effectifs", legislature: 17 })).toMatchObject({
        failed: false,
        content: { id: "groupes.effectifs.17", legislature: "17e législature", unite: "membres", calcul: "Membres en fin de période.", lignes: [["RN", 122.46]], nombre_de_lignes: 1 },
    });
    expect(sources.number("122 membres [groupes.effectifs.17].")).toMatchObject({
        text: "122 membres [1].",
        sources: [{ ref: 1, origin: "Statistique", title: "Effectifs par groupe", detail: "17e législature", excerpt: null, url: "/statistics?legislature=17", statistic: { id: "groupes.effectifs", legislature: 17 } }],
    });
});

it("accepte un numéro de législature écrit en texte", async () => {
    const { read, statistics } = setup();

    await read({ statistique: "groupes.effectifs", legislature: "17" });

    expect(statistics.read).toHaveBeenCalledWith("groupes.effectifs", { legislature: 17, subjectId: undefined, theme: undefined });
});

it("nomme le député et renvoie vers sa fiche", async () => {
    const { read, sources, statistics } = setup();

    expect(await read({ statistique: "acteurs.presence", sujet: "PA1", legislature: "toutes" })).toMatchObject({ content: { sujet: "Ada Martin" } });
    expect(statistics.read).toHaveBeenCalledWith("acteurs.presence", { legislature: "toutes", subjectId: "PA1", theme: undefined });
    expect(sources.number("[acteurs.presence.toutes.PA1]").sources).toEqual([{
        ref: 1,
        origin: "Statistique",
        title: "Taux de présence",
        detail: "Ada Martin · toutes législatures",
        excerpt: null,
        url: "/deputes/PA1#presence-mois",
        statistic: { id: "acteurs.presence", legislature: "toutes", subjectId: "PA1", subjectName: "Ada Martin" },
    }]);
});

it("ouvre la fiche sur la législature du chiffre", async () => {
    const { read, sources } = setup();

    await read({ statistique: "acteurs.presence", sujet: "PA1", legislature: 16 });

    expect(sources.number("[acteurs.presence.16.PA1]").sources[0]?.url).toBe("/deputes/PA1?legislature=16#presence-mois");
});

it("annonce toutes les législatures quand le calcul les couvre toutes", async () => {
    const { read } = setup();

    expect(await read({ statistique: "scrutins.participation", legislature: 17 })).toMatchObject({ content: { id: "scrutins.participation.toutes", legislature: "toutes législatures" } });
});

it("rend une longue série par parties", async () => {
    const { read, statistics } = setup();
    statistics.read.mockResolvedValue(ok({ shape: "timeseries", points: Array.from({ length: 130 }, (_, i) => ({ label: `J${i}`, value: i })) }));

    expect(await read({ statistique: "groupes.effectifs", legislature: 17 })).toMatchObject({ content: { nombre_de_lignes: 130, suite_a_partir_de: 120 } });
    expect(await read({ statistique: "groupes.effectifs", legislature: 17, a_partir_de: 120 })).toMatchObject({ content: { lignes: Array.from({ length: 10 }, (_, i) => [`J${120 + i}`, 120 + i]), suite_a_partir_de: undefined } });
});

it("lit un classement en partant du dernier", async () => {
    const { read, statistics } = setup();
    statistics.read.mockResolvedValue(ok({ shape: "distribution", items: [{ label: "premier", value: 9 }, { label: "dernier", value: 1 }] }));

    expect(await read({ statistique: "groupes.effectifs", legislature: 17, depuis_la_fin: true })).toMatchObject({ content: { lignes: [["dernier", 1], ["premier", 9]] } });
});

it.each([
    [{ statistique: "groupes.taille" }, "Statistique inconnue"],
    [{ statistique: "acteurs.presence" }, "« sujet » est obligatoire"],
    [{ statistique: "groupes.effectifs", sujet: "RN", legislature: 17 }, "porte sur tous"],
    [{ statistique: "groupes.effectifs", legislature: "toutes" }, "une législature à la fois"],
    [{ statistique: "groupes.effectifs" }, "une législature à la fois"],
    [{ statistique: "groupes.effectifs", legislature: "la dernière" }, "attend un numéro"],
])("explique un appel impossible (%j)", async (input, message) => {
    const { read, statistics } = setup();

    expect(await read(input)).toMatchObject({ failed: true, content: { erreurs: [expect.stringContaining(message)] } });
    expect(statistics.read).not.toHaveBeenCalled();
});

it.each([["INVALID_INPUT", "legislature"], ["NOT_FOUND", "Rien ne correspond"], ["DB_ERROR", "indisponible"]] as const)("explique un échec %s", async (error, message) => {
    const { read, statistics } = setup();
    statistics.read.mockResolvedValue(err(error));

    expect(await read({ statistique: "classement.deputes", legislature: 17, theme: "inconnu" })).toMatchObject({ failed: true, content: { erreurs: [expect.stringContaining(message)] } });
});

it("refuse un député qui n'existe pas", async () => {
    const { read, contents } = setup();
    contents.findByIds.mockResolvedValue([]);

    expect(await read({ statistique: "acteurs.presence", sujet: "PA9" })).toMatchObject({ failed: true });
});
