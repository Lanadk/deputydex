import { isOk } from "@/app/_shared/result-pattern/result";
import { parseSearchFilters, SearchKind } from "@/app/domains/search/filters/search.filters";
import { ISearchRepository } from "@/app/domains/search/repositories/ISearchRepository";
import { SECTION_ORDER } from "@/app/domains/search/references/search-kinds";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";

/*
 * Quel contenu répond à une phrase. Une phrase mal servie devient une ligne ici.
 *  1. elle nomme un contenu : lui seul ;
 *  2. elle le suggère : lui d'abord, les autres dessous ;
 *  3. elle ne dit rien : l'ordre habituel.
 */

const lexicon = {
    ministries: [],
    groups: [
        {
            id: "RN",
            label: "Rassemblement National",
            codes: ["RN"],
            currentCode: "RN",
            aliases: [{ text: "RN", match: "any" as const, unless: [] }],
        },
    ],
    deputies: [],
};

/** Chaque contenu demandé a un résultat : seul l'ordre et le choix sont observés. */
const repository: ISearchRepository = {
    search: async () => ({ hits: [], total: 1, facets: {} }),
    overview: async ({ kinds }) => ({ sections: kinds.map((kind) => ({ kind, total: 1, hits: [] })), facets: {} }),
    getDossierTitle: async () => null,
    countPeople: async () => [],
};

async function run(query: string) {
    let listed: SearchKind[] | null = null;
    const result = await searchUseCase(
        {
            ...repository,
            search: async (criteria) => {
                listed = criteria.kinds;
                return repository.search(criteria);
            },
        },
        { getLexicon: async () => lexicon },
        { getRates: async () => [], getLegislatures: async () => [16, 17] },
        { getDeputesList: async () => [] },
        parseSearchFilters({ q: query }),
        new Date("2026-12-27T12:00:00Z"),
    );
    return {
        listed: listed as SearchKind[] | null,
        order: isOk(result) ? result.data.sections.map(({ kind }) => kind) : [],
    };
}

const NAMES: [SearchKind, string[]][] = [
    ["ballots", ["vote", "votes", "scrutin", "scrutins"]],
    [
        "dossiers",
        ["loi", "lois", "texte de loi", "textes de loi", "dossier", "dossiers", "législation", "projet de loi", "propositions de loi"],
    ],
    ["questions", ["question", "questions", "interrogations", "interpellation"]],
    [
        "speeches",
        [
            "débat", "débats", "discours", "intervention en séance", "interventions", "allocution", "comptes rendus",
            "explications de vote", "rappel au règlement", "discussion générale", "prises de parole",
        ],
    ],
    ["amendments", ["amendement", "amendements", "sous-amendements"]],
];

/** Ces mots désignent le contenu et restent le sujet cherché. */
const KEPT: [SearchKind, string[]][] = [
    [
        "ballots",
        [
            "motion de censure", "motions de censure", "motion de rejet préalable", "motion de renvoi",
            "motion référendaire", "motion d'ajournement", "vote de confiance",
        ],
    ],
    [
        "dossiers",
        [
            "loi de finances", "loi de financement", "loi organique", "loi constitutionnelle", "loi de programmation",
            "commission d'enquête", "mission d'information", "rapport d'information",
        ],
    ],
    ["questions", ["question prioritaire de constitutionnalité"]],
    ["speeches", ["déclaration de politique générale"]],
];
const FORMS = ["%", "% sur l'eau", "les % sur l'eau", "montre-moi les % sur l'eau", "% concernant l'eau", "% sur l'eau en 2025"];

describe("règle 1 : la phrase nomme un contenu", () => {
    it.each(NAMES.flatMap(([kind, words]) => words.flatMap((word) => FORMS.map((form) => [form.replace("%", word), kind] as const))))(
        "« %s » : %s seuls",
        async (query, kind) => {
            expect((await run(query)).listed).toEqual([kind]);
        },
    );

    it.each(
        KEPT.flatMap(([kind, words]) =>
            words.flatMap((word) =>
                [word, `toutes les ${word}`, `les dernières ${word}`, `montre-moi les ${word}`].map(
                    (query) => [query, kind] as const,
                ),
            ),
        ),
    )("« %s » : %s seuls", async (query, kind) => {
        expect((await run(query)).listed).toEqual([kind]);
    });

    it("garde les mots qui sont le sujet", () => {
        const read = interpretQueryUseCase("Toutes les motions de censure", lexicon);

        expect(read.text).toBe("motions censure");
        expect(read.detections.map(({ criteria }) => criteria.kind)).toEqual(["ballots"]);
    });

    it.each(["qui a voté la motion de censure", "combien de motions de censure", "qui a voté contre la loi de finances"])(
        "« %s » : le sujet reste cherché",
        (query) => {
            expect(interpretQueryUseCase(query, lexicon).text).toMatch(/censure|finances/);
        },
    );

    it("lit le sort après les mots gardés", () => {
        const read = interpretQueryUseCase("motions de censure adoptées", lexicon);

        expect(read.text).toBe("motions censure");
        expect(Object.assign({}, ...read.detections.map(({ criteria }) => criteria))).toEqual({
            kind: "ballots",
            outcome: "adopted",
        });
    });

    it("ne cherche pas le mot qui nomme", () => {
        expect(interpretQueryUseCase("votes sur le nucléaire", lexicon).text).toBe("nucléaire");
        expect(interpretQueryUseCase("votes sur", lexicon).text).toBe("");
    });

    it("applique le sort demandé", () => {
        const [detection] = interpretQueryUseCase("votes rejetés sur le logement", lexicon).detections;

        expect(detection?.criteria).toEqual({ kind: "ballots", outcome: "rejected" });
    });

    it("ne vide pas la page quand le contenu nommé ignore le groupe", async () => {
        const { listed, order } = await run("votes sur l'eau du RN");

        expect(listed).toBeNull();
        expect(order.length).toBeGreaterThan(0);
    });
});

describe("règle 2 : la phrase suggère un contenu", () => {
    it.each<[string, SearchKind]>([
        ["Texte", "dossiers"],
        ["la loi Duplomb", "dossiers"],
        ["où en est la loi sur la fin de vie", "dossiers"],
        ["qui a voté contre la réforme des retraites", "ballots"],
        ["intervention militaire au Sahel", "speeches"],
        ["le 49.3 sur le budget", "ballots"],
        ["le PLFSS et l'hôpital", "dossiers"],
        ["ratification du traité avec le Mercosur", "dossiers"],
        ["la question de confiance", "questions"],
        ["qui a dit « pouvoir d'achat »", "speeches"],
    ])("« %s » : %s en premier, les autres dessous", async (query, kind) => {
        const { listed, order } = await run(query);

        expect(listed).toBeNull();
        expect(order[0]).toBe(kind);
        expect(order.length).toBeGreaterThan(1);
    });
});

describe("règle 3 : la phrase ne dit rien du contenu", () => {
    it.each(["nucléaire", "pouvoir d'achat"])("« %s » : l'ordre habituel", async (query) => {
        const { listed, order } = await run(query);

        expect(listed).toBeNull();
        expect(order).toEqual(SECTION_ORDER);
    });
});

describe("« qui a voté » : des noms, scrutin par scrutin", () => {
    it.each<[string, string[] | null]>([
        ["qui a voté contre la réforme des retraites", ["contre"]],
        ["qui a voté pour la fin de vie", ["pour"]],
        ["qui a voté la motion de censure", ["contre", "pour", "abstention"]],
        ["qui s'est abstenu sur l'immigration", ["abstention"]],
        ["quels députés ont voté contre le budget", ["contre"]],
        ["quels groupes ont voté pour le budget", ["pour"]],
        ["quels députés du RN ont voté contre le budget", ["contre"]],
        ["qui vote le plus contre son groupe", null],
        ["qui a le plus voté", null],
        ["comment le RN a voté sur les retraites", null],
        ["votes sur le budget", null],
    ])("« %s » : %j", (query, positions) => {
        expect(interpretQueryUseCase(query, lexicon).voters).toEqual(positions);
    });

    const vote = (depute_uid: string, position: string, groupe_code: string) => ({
        depute_uid,
        prenom: "Ada",
        nom: depute_uid,
        groupe_code,
        groupe_label: `Groupe ${groupe_code}`,
        position,
        groupe_position: null,
        groupe_position_reference: null,
        par_delegation: false,
    });
    const ballot = (id: string, title: string, date: number) => ({
        id,
        kind: "ballots" as const,
        title,
        excerpt: "",
        category: "rejeté",
        author: null,
        groupCodes: [],
        legislature: 17,
        date,
        answered: null,
        results: [],
        copies: null,
        votes: null,
        position: null,
        companionPosition: null,
        url: null,
    });

    async function ask(query: string) {
        const hits = [
            ballot("AMENDEMENT", "l'amendement n° 5", 3_000),
            ballot("ENSEMBLE", "l'\u0002ensemble\u0003 de la proposition de loi", 1_000),
        ];
        const result = await searchUseCase(
            { ...repository, overview: async () => ({ sections: [{ kind: "ballots", total: 2, hits }], facets: {} }) },
            { getLexicon: async () => lexicon },
            { getRates: async () => [], getLegislatures: async () => [16, 17] },
            { getDeputesList: async () => [] },
            parseSearchFilters({ q: query }),
            new Date("2026-12-27T12:00:00Z"),
            { getScrutinVotes: async () => [vote("PA1", "contre", "RN"), vote("PA2", "contre", "SOC"), vote("PA3", "pour", "RN")] },
        );
        return isOk(result) ? result.data : undefined;
    }

    it("détaille chaque scrutin, le vote sur l'ensemble d'abord, sans rien additionner", async () => {
        const data = await ask("qui a voté contre la réforme des retraites");

        expect(data?.voters?.ballots.map(({ uid }) => uid)).toEqual(["ENSEMBLE", "AMENDEMENT"]);
        expect(data?.voters?.ballots[0]).toMatchObject({
            title: "l'ensemble de la proposition de loi",
            positions: [{ position: "contre", total: 2, groups: [{ code: "RN" }, { code: "SOC" }] }],
        });
        expect(data?.interpretation?.notices).toEqual([]);
        expect(data?.topDeputies).toEqual([]);
    });

    it("ne garde que les votants du groupe nommé", async () => {
        const data = await ask("quels députés du RN ont voté contre le budget");

        expect(data?.voters?.ballots[0]?.positions).toMatchObject([{ total: 1, groups: [{ code: "RN" }] }]);
    });
});