/** @jest-environment node */
import type { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const lexicon: LexiconEntity = { ministries: [], groups: [], deputies: [] };
const read = (query: string) => interpretQueryUseCase(query, lexicon, new Date("2026-12-27T12:00:00Z"));

describe("« quel groupe est le plus… », one theme after the other", () => {
    it.each([
        [
            "amendements-groupes",
            "quel groupe dépose le plus d'amendements",
            "quel parti fait adopter le plus d'amendements",
        ],
        ["questions-groupes", "quel groupe pose le plus de questions", "les groupes qui posent le moins de questions"],
        ["paroles-camps", "quel groupe parle le plus", "quel parti intervient le moins"],
        ["remuneration-groupes", "quel groupe gagne le plus", "quel groupe est le mieux payé"],
        ["feminisation-groupes-classement", "quel groupe compte le plus de femmes", "quel groupe est le plus féminisé"],
        ["age-des-deputes-groupes", "quel groupe est le plus jeune", "quel parti est le plus âgé"],
        ["cumul-mandats-groupes", "quel groupe a les députés les plus anciens", "quel groupe est le plus expérimenté"],
        [
            "proximite-entre-groupes-gouvernement",
            "quel groupe est le plus proche du gouvernement",
            "quel parti vote le plus avec le gouvernement",
        ],
        [
            "proximite-entre-groupes-paires",
            "quels groupes votent le plus ensemble",
            "quels partis sont les plus proches",
        ],
        ["cohesion-groupes-classement", "quel groupe est le plus soudé", "quel parti est le moins discipliné"],
        ["expression-votes-classement", "quel groupe s'abstient le plus", "quel parti tranche le plus"],
        ["positions-de-vote-classement", "quel groupe vote le plus contre", "quel parti vote le plus pour"],
        ["effectifs-groupes-classement", "quel est le plus grand groupe", "quel groupe a le plus de députés"],
        ["presence-groupes", "quel groupe est le plus absent", "quel parti est le moins présent"],
        ["participation-presence-classement", "quel groupe vote le moins", "quel parti participe le plus"],
    ])("shows %s", (section, first, second) => {
        for (const query of [first, second]) {
            const { charts, ranking, text } = read(query);

            expect([query, charts.flatMap((chart) => chart.sections)]).toEqual([query, [section]]);
            expect(ranking).toBeNull();
            expect(text).toBe("");
        }
    });

    it("says when the site does not compare groups on the subject", () => {
        const { charts, notices, text } = read("quel groupe compte le plus d'agriculteurs");

        expect(charts).toEqual([]);
        expect(notices).toEqual(["la comparaison des professions entre les groupes"]);
        expect(text).toBe("");
    });

    it.each(["quel groupe parle le plus des loups", "quels députés du groupe sont les plus absents"])(
        "does not answer « %s » with a group chart",
        (query) => {
            expect(read(query).charts.flatMap((chart) => chart.sections)).toEqual([]);
        },
    );
});

describe("« le député le plus… », one theme after the other", () => {
    it.each([
        ["age-des-deputes-individuel", "Le député le plus jeune", "qui est le doyen"],
        ["age-des-deputes-individuel", "la députée la plus âgée", "les députés les plus jeunes"],
        ["amendements-deputes", "qui dépose le plus d'amendements", "le député avec le plus d'amendements"],
        ["questions-classement", "qui pose le plus de questions", "le député qui pose le moins de questions"],
        ["paroles-orateurs", "qui parle le plus", "les députés les plus bavards"],
        ["remuneration-classement", "qui gagne le plus", "le député le mieux payé"],
    ])("shows %s", (section, first, second) => {
        for (const query of [first, second]) {
            const { charts, text, criteria } = read(query);

            expect([query, charts.flatMap((chart) => chart.sections)]).toEqual([query, [section]]);
            expect(criteria).toEqual([]);
            expect(text).toBe("");
        }
    });

    it("searches the texts when the sentence has a subject", () => {
        expect(read("qui parle le plus des loups").charts).toEqual([]);
    });
});
