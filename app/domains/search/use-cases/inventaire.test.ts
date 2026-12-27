/** @jest-environment node */
/*
 * Les questions de l'inventaire (`deputydex-search/docs/inventaire.md`), posées
 * à la recherche : ce que le visiteur doit obtenir, numéro par numéro.
 *
 * ANSWERED : la recherche répond. GAPS : elle répond mal ou à côté ; le test
 * échoue exprès, et signalera la correction (déplacer alors la ligne dans
 * ANSWERED). NOT_COVERED : la donnée ou l'affichage n'existe pas encore.
 */
import { isOk } from "@/app/_shared/result-pattern/result";
import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import { parseSearchFilters, SearchCriteria } from "@/app/domains/search/filters/search.filters";
import { searchUseCase } from "@/app/domains/search/use-cases/search.use-case";

type Match = GroupEntity["aliases"][number]["match"];

// Alias repris de `domains/groups/aliases.py` (deputydex-search).
const group = (id: string, label: string, codes: string[], code: Match, names: [string, Match][]): GroupEntity => ({
    id,
    label,
    codes,
    currentCode: codes[0]!,
    aliases: [[id, code] as const, ...names].map(([text, match]) => ({ text, match, unless: [] })),
});

const deputy = (id: string, firstName: string, lastName: string, more: Partial<DeputyEntity>): DeputyEntity => ({
    id,
    firstName,
    lastName,
    currentGroup: "EPR",
    groupCodes: [more.currentGroup ?? "EPR"],
    gender: "M",
    birthDate: "1975-01-01",
    jobs: [],
    departments: ["Paris"],
    ...more,
});

const lexicon = {
    ministries: ["Santé et prévention", "Intérieur"],
    groups: [
        group("EPR", "Ensemble pour la République", ["EPR"], "any", [["ensemble pour la république", "any"]]),
        group("LFI", "La France insoumise", ["LFI-NFP"], "any", [["france insoumise", "any"], ["insoumis", "any"]]),
        group("RN", "Rassemblement National", ["RN"], "any", [["rassemblement national", "any"]]),
        group("SOC", "Socialistes", ["SOC"], "uppercase", [["socialistes", "any"], ["socialiste", "cue"], ["ps", "cue"]]),
    ],
    deputies: [
        deputy("PA1", "Mathilde", "Panot", { currentGroup: "LFI-NFP", gender: "F", departments: ["Val-de-Marne"] }),
        deputy("PA2", "Gabriel", "Attal", {}),
        deputy("PA3", "Marc", "Durand", { currentGroup: "RN", jobs: ["Agriculteur"] }),
        deputy("PA4", "Lise", "Moreau", { currentGroup: "SOC", gender: "F" }),
    ],
};

const sitting = lexicon.deputies.map((one) => ({
    uid: one.id,
    prenom: one.firstName,
    nom: one.lastName,
    groupe_code: one.currentGroup,
}));

/** Ce que le visiteur obtient, réduit à ce que les attentes comparent. */
async function ask(question: string) {
    let engine: SearchCriteria | null = null;
    const result = await searchUseCase(
        {
            search: async (criteria) => ((engine = criteria), { hits: [], total: 0, facets: {} }),
            overview: async (criteria) => ((engine = criteria), { sections: [], facets: {} }),
            getDossierTitle: async () => null,
            countPeople: async () => [],
        },
        { getLexicon: async () => lexicon },
        { getRates: async () => [], getLegislatures: async () => [16, 17] },
        { getDeputesList: async () => sitting as never },
        parseSearchFilters({ q: question }),
        new Date("2026-12-27T12:00:00Z"),
    );
    if (!isOk(result)) throw new Error(question);
    const { interpretation, ranking } = result.data;
    return {
        ranking: ranking?.title ?? null,
        answer: interpretation?.answer ?? null,
        charts: (interpretation?.charts ?? []).map(
            (c) => `${c.scope}:${c.id}:${c.sections.join("+")}${c.block ? `#${c.block}` : ""}`,
        ),
        pages: (interpretation?.destinations ?? []).map((destination) => destination.href),
        notices: interpretation?.notices ?? [],
        engine: engine as SearchCriteria | null,
    };
}

type Expected = Partial<Record<keyof Awaited<ReturnType<typeof ask>>, unknown>>;
type Case = [number: number, question: string, expected: Expected];

const chart = (...starts: string[]) => ({
    charts: expect.arrayContaining(starts.map((start) => expect.stringMatching(new RegExp(`^${start}`)))),
});
const pages = (...hrefs: string[]) => ({ pages: expect.arrayContaining(hrefs) });
const notice = (text: string) => ({ notices: expect.arrayContaining([text]) });
const searches = (criteria: Partial<Record<keyof SearchCriteria, unknown>>) => ({
    engine: expect.objectContaining(criteria),
});
const including = (...values: string[]) => expect.arrayContaining(values);

const ANSWERED: Case[] = [
    [1, "Panot", { ...pages("/deputes/PA1"), ...searches({ text: "Panot" }) }],
    [2, "députés du Val-de-Marne", { answer: "1 député en mandat : Val-de-Marne." }],
    [4, "députés du groupe RN", { answer: "1 député en mandat : groupe Rassemblement National." }],
    [5, "députés de la commission des finances", notice("les commissions")],
    [6, "qui est le plus jeune député", chart("assembly:age-des-deputes:age-des-deputes-individuel")],
    [7, "femmes députées du groupe socialiste", { answer: "1 député en mandat : groupe Socialistes · femmes." }],
    [8, "députés agriculteurs", { answer: "1 député en mandat : agriculteurs." }],
    [9, "parcours de Mathilde Panot", chart("deputy:PA1:mandats")],
    [10, "déclaration d'intérêts de Gabriel Attal", chart("deputy:PA2:hatvp")],
    [11, "patrimoine de Gabriel Attal", chart("deputy:PA2:hatvp")],
    [13, "qui participe le moins aux votes solennels", {
        ranking: null,
        engine: null,
        ...pages("/classement?theme=votes_solennels&ordre=moins-bons"),
    }],
    [14, "participation de Gabriel Attal", chart("deputy:PA2:participation-scrutins")],
    [15, "qui vote le plus contre son groupe", {
        ranking: null,
        engine: null,
        answer: expect.stringContaining("ne sait pas encore"),
    }],
    [16, "fidélité de Mathilde Panot à son groupe", chart("deputy:PA1:votes-comportement")],
    [17, "derniers votes de Gabriel Attal", chart("deputy:PA2:votes-recents")],
    [18, "scrutins sur les retraites", searches({ text: "retraites", kinds: ["ballots"] })],
    [21, "comment Gabriel Attal a voté sur les retraites", { ...pages("/deputes/PA2"), ...notice("les votes") }],
    [22, "comment le RN a voté sur les retraites", { ...pages("/groupes/RN"), ...notice("les votes") }],
    [24, "présence de Mathilde Panot", chart("deputy:PA1:presence-synthese")],
    [25, "quels députés sont les plus absents", { ranking: expect.stringContaining("les plus absents") }],
    [26, "présence par groupe", chart("assembly:participation-presence:presence-groupes")],
    [27, "présence selon le jour de la semaine", {
        charts: ["assembly:participation-presence:presence-rythme#chart-presence-jour-semaine"],
    }],
    [29, "amendements sur le nucléaire", searches({ text: "nucléaire", kinds: ["amendments"] })],
    [30, "amendements de Mathilde Panot sur les retraites", searches({ text: "retraites", actorUids: ["PA1"] })],
    [31, "amendements adoptés sur le logement", searches({ text: "logement", outcome: "adopted" })],
    [32, "qui dépose le plus d'amendements", chart("assembly:amendements:amendements-deputes")],
    [33, "taux d'adoption des amendements par groupe", chart("assembly:amendements:")],
    [34, "les textes les plus amendés", chart("assembly:amendements:amendements-textes")],
    [35, "qui co-signe avec qui", chart("assembly:amendements:amendements-collaborations")],
    [36, "avec qui Mathilde Panot co-signe", notice("les co-signatures")],
    [37, "questions sur les pesticides", searches({ text: "pesticides", kinds: ["questions"] })],
    [38, "questions de Gabriel Attal", chart("deputy:PA2:questions")],
    [39, "qui pose le plus de questions", chart("assembly:questions-gouvernement:questions-classement")],
    [40, "questions au ministre de la Santé", searches({ ministries: ["Santé et prévention"] })],
    [41, "délais de réponse du gouvernement aux questions", chart("assembly:questions-gouvernement:questions-reponses")],
    [42, "thèmes les plus interrogés", chart("assembly:questions-gouvernement:questions-vue-ensemble")],
    [43, "débats sur l'immigration", searches({ text: "immigration", kinds: ["speeches"] })],
    [44, "qui a dit « pouvoir d'achat »", searches({ text: "pouvoir achat", kinds: including("speeches") })],
    [45, "ce que Gabriel Attal a dit sur l'école", searches({ text: "école", actorUids: ["PA2"] })],
    [46, "qui prend le plus la parole", chart("assembly:prises-de-parole:paroles-orateurs")],
    [47, "temps de parole par groupe", chart("assembly:prises-de-parole:")],
    [49, "projet de loi sur la fin de vie", searches({ text: "fin vie", kinds: ["dossiers"] })],
    [50, "où en est la loi sur la fin de vie", searches({ kinds: including("dossiers") })],
    [51, "qui est rapporteur du budget", notice("les rapports")],
    [52, "dossiers législatifs de Mathilde Panot", chart("deputy:PA1:dossiers-legislatifs")],
    [53, "qui a travaillé sur le nucléaire", searches({ text: "nucléaire" })],
    [55, "groupe RN", pages("/groupes/RN")],
    [56, "taille des groupes", chart("assembly:effectifs-groupes")],
    [57, "quel groupe est le plus soudé", chart("assembly:cohesion-groupes")],
    [58, "quels groupes votent le plus ensemble", chart("assembly:proximite-entre-groupes")],
    [59, "positions de vote des groupes", chart("assembly:positions-de-vote:positions-de-vote-bilan")],
    [60, "âge moyen par groupe", chart("assembly:age-des-deputes:age-des-deputes-groupes")],
    [61, "badges du groupe RN", pages("/groupes/RN")],
    [63, "combien gagne Gabriel Attal", chart("deputy:PA2:remuneration")],
    [64, "quels députés sont les mieux payés", chart("assembly:remuneration-deputes:remuneration-classement")],
    [65, "retenues pour absence", chart("assembly:remuneration-deputes")],
    [66, "classement des députés par score", pages("/classement")],
    [67, "députés avec le badge frondeur", notice("les badges")],
    [68, "parité à l'Assemblée", chart("assembly:femmes-assemblee")],
    [69, "âge moyen des députés", chart("assembly:age-des-deputes")],
    [70, "qui est le président de l'Assemblée", { ...pages("/legislatures"), engine: null }],
    [71, "les ministres du gouvernement Bayrou", { ...pages("/legislatures"), engine: null }],
    [72, "date de la dissolution", { ...pages("/legislatures"), engine: null }],
];

const GAPS: Case[] = [
    // Classe sur le taux de participation, pas sur le nombre de votes.
    [12, "quel député a le plus voté", { ranking: expect.stringContaining("nombre") }],
    // « adoptées » reste cherché comme un mot, dans tous les contenus.
    [19, "motions de censure adoptées", searches({ kinds: ["ballots"], outcome: "adopted" })],
    // Les scrutins sont exclus d'une question sur un vote.
    [20, "qui a voté contre la réforme des retraites", searches({ kinds: including("ballots") })],
    // « plus serré » est cherché dans les titres.
    [23, "le scrutin le plus serré", { engine: null }],
];

const NOT_COVERED: [number: number, reason: string][] = [
    [3, "mon député par commune : aucune correspondance commune → circonscription"],
    [28, "qui était présent tel jour"],
    [48, "qui interrompt le plus"],
    [54, "nombre de textes examinés par législature"],
    [62, "entrées et sorties d'un groupe"],
    [73, "réunions d'une commission"],
    [74, "origines géographiques des députés"],
];

/** Ce que le site affiche, la recherche le montre : « combien gagne X » ne se refuse pas. */
describe("what the site shows, the search shows", () => {
    it.each([
        ["combien touche Gabriel Attal", "deputy:PA2:remuneration"],
        ["salaire de Gabriel Attal", "deputy:PA2:remuneration"],
        ["Gabriel Attal est payé combien", "deputy:PA2:remuneration"],
        ["retenues de Gabriel Attal", "deputy:PA2:remuneration"],
        ["combien gagne le RN", "assembly:remuneration-deputes:remuneration-groupes"],
        ["salaires du groupe RN", "assembly:remuneration-deputes:remuneration-groupes"],
        ["combien gagne un député", "assembly:remuneration-deputes"],
    ])("« %s »", async (question, expected) => {
        expect(await ask(question)).toMatchObject({ ...chart(expected), notices: [], engine: null });
    });
});

describe("the questions of the inventory", () => {
    it.each(ANSWERED)("%i « %s » is answered", async (_, question, expected) => {
        expect(await ask(question)).toMatchObject(expected);
    });

    it.failing.each(GAPS)("%i « %s » is not answered yet", async (_, question, expected) => {
        expect(await ask(question)).toMatchObject(expected);
    });

    for (const [number, reason] of NOT_COVERED) it.todo(`${number} : ${reason}`);

    it("sorts every question of the inventory once", () => {
        const numbers = [...ANSWERED, ...GAPS, ...NOT_COVERED].map(([number]) => number).sort((a, b) => a - b);

        expect(numbers).toEqual(Array.from({ length: 74 }, (_, index) => index + 1));
    });
});
