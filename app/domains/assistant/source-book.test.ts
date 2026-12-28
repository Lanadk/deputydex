import { citedIds, createSourceBook } from "@/app/domains/assistant/source-book";

const STATISTIC = "groupes.effectifs.17";

function setup() {
    const sources = createSourceBook();
    sources.addPage(
        STATISTIC,
        { title: "Effectifs", detail: "", url: "/statistics", statistic: { id: "groupes.effectifs", legislature: 17 } },
        { title: "Effectifs par groupe", unit: "membres", period: "17e législature", rows: [{ label: "Socialistes et apparentés", value: 67 }, { label: "Double", value: 17 }, { label: "Double", value: 0 }] },
    );
    sources.add("deputes", { id: "PA1", firstName: "Ada", lastName: "Martin", currentGroup: "SOC" });
    sources.add("scrutins", { id: "V1", title: "Le budget", url: "/scrutins/V1", category: "adopté", votesFor: 135, votesAgainst: 64, abstentions: 89, date: 1685923200 });
    sources.add("debats", { id: "D1", author: "Ada Martin", url: "/debats/D1" });
    return sources;
}

it("relit le chiffre désigné dans la statistique, et ajoute celle-ci aux sources", () => {
    expect(setup().number(`{{chiffre ${STATISTIC} | socialistes et  apparentes}}\n\nIls sont 67.`)).toMatchObject({
        text: "Ils sont 67.",
        memory: "Ils sont 67.",
        figures: [{ label: "Socialistes et apparentés", value: 67, unit: "membres", period: "17e législature", title: "Effectifs par groupe", url: "/statistics" }],
        sources: [{ ref: 1, title: "Effectifs" }],
    });
});

it.each([
    ["une ligne inconnue", `{{chiffre ${STATISTIC} | Inventé}}`],
    ["une ligne en double", `{{chiffre ${STATISTIC} | Double}}`],
    ["une statistique jamais lue", "{{chiffre groupes.presence.17 | RN}}"],
    ["un document jamais lu", "{{carte PA9}}"],
    ["un document sans carte", "{{carte D1}}"],
    ["une marque mal formée", "{{ }} {{graphique PA1}} {{carte PA1 PA2}}"],
])("n'affiche rien pour %s", (_, mark) => {
    expect(setup().number(`Texte.\n- ${mark}\n\nSuite.`)).toMatchObject({ text: "Texte.\n\nSuite.", figures: [], cards: [], sources: [] });
});

it("mène une intervention à son débat, et une réunion à aucune page", () => {
    const sources = setup();
    sources.add("reunions", { id: "R1", title: "Commission", url: "/debats/seance/17/CR1" });

    expect(sources.number("Dit [D1], réunis [R1].").sources).toMatchObject([{ url: "/debats/intervention/D1" }, { url: null }]);
});

it("dit de quel domaine vient chaque source, avec ce qui la situe", () => {
    const sources = setup();
    sources.add("amendements", { id: "AM1", title: "Article 2", author: "Ada Martin", groupCodes: ["SOC"], date: 1685923200, legislature: 16 });

    expect(sources.number(`[AM1] [V1] [D1] [${STATISTIC}]`).sources).toMatchObject([
        { origin: "Amendement", title: "Article 2", detail: "Ada Martin · SOC · 05/06/2023 · 16e législature" },
        { origin: "Scrutin", title: "Le budget", detail: "05/06/2023 · adopté" },
        { origin: "Intervention en séance", title: "Intervention en séance", detail: "Ada Martin" },
        { origin: "Statistique", title: "Effectifs" },
    ]);
});

it("garde un groupe désigné dans le texte, et retire le reste", () => {
    const text = "Le {{groupe EPR}} parle de l'EPR {{groupe <b>}}.";

    expect(setup().number(text)).toMatchObject({ text: "Le {{groupe EPR}} parle de l'EPR .", memory: "Le {{groupe EPR}} parle de l'EPR ." });
});

it("relève les identifiants cités, sans les autres crochets", () => {
    expect(citedIds("Dit [D1, 3798690] puis [groupes.presence.17] [sic].")).toEqual(["D1", "3798690", "groupes.presence.17"]);
});

it("ne donne pas à un comptage l'identifiant d'un comptage déjà cité", () => {
    expect(createSourceBook().nextCountId()).toBe("comptage-1");
    expect(createSourceBook(["comptage-1", "comptage-2"]).nextCountId()).toBe("comptage-3");
});

it("rend les cartes désignées, une seule fois chacune", () => {
    expect(setup().number("Voici.\n{{carte PA1}}\n{{carte V1}}\n{{carte PA1}}").cards).toEqual([
        { kind: "deputes", id: "PA1", title: "Ada Martin", url: "/deputes/PA1", groupCode: "SOC" },
        { kind: "scrutins", id: "V1", title: "Le budget", url: "/scrutins/V1", date: expect.stringContaining("2023"), outcome: "adopté", votes: { for: 135, against: 64, abstentions: 89 } },
    ]);
});
