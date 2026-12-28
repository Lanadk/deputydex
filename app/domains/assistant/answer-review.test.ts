import { asksPosition, reviewAnswer } from "@/app/domains/assistant/answer-review";

const facts = { unverified: [], measured: false, searched: true, searchedGroups: [], recalled: false, uncrossed: false, positionAsked: false, unseenNames: [], unseenQuotes: [] };

it.each([
    "Ada Martin est la plus active sur ce sujet.",
    "Ada Martin et Bea Roy ressortent le plus.",
    "Le groupe SOC arrive en tête.",
])("demande un comptage avant un classement (%s)", (answer) => {
    expect(reviewAnswer(answer, facts)).toHaveLength(1);
    expect(reviewAnswer(answer, { ...facts, measured: true })).toEqual([]);
});

it.each([
    "Je n'ai pas cette information dans les données de Députédex.",
    "Les données ne permettent pas de le dire.",
])("demande un autre essai avant de dire que l'information manque (%s)", (answer) => {
    expect(reviewAnswer(answer, facts)).toHaveLength(1);
    expect(reviewAnswer(answer, { ...facts, searched: false })).toEqual([]);
});

describe("groupes dits silencieux", () => {
    const answer = "{{groupe RN}} défend le projet.\n\nPour les autres ({{groupe EPR}}, {{groupe SOC}}), je n'ai pas de déclaration vérifiée.";

    it("demande de chercher ceux qui ne l'ont pas été, même après un comptage", () => {
        const [remark] = reviewAnswer(answer, { ...facts, measured: true, searchedGroups: ["SOC"] });

        expect(remark).toContain(": EPR.");
    });

    it("laisse passer ceux qui ont été cherchés", () => {
        expect(reviewAnswer(answer, { ...facts, searchedGroups: ["SOC", "EPR"] })).toEqual([]);
    });
});

it.each([
    "Je retire les chiffres de ma réponse précédente.",
    "Je dois aussi corriger ma réponse précédente.",
    "Les identifiants que je cite (3798690) n'existent pas dans les données.",
])("refuse un désaveu quand les documents existent (%s)", (answer) => {
    expect(reviewAnswer(answer, { ...facts, recalled: true })).toHaveLength(1);
    expect(reviewAnswer(answer, facts)).toEqual([]);
});

it.each([
    ["Quelle est la position de chaque groupe ?", true],
    ["Que défend Aymeric Caron au sujet de la corrida ?", true],
    ["Quelle était la position du RN sur le scrutin n° 489 ?", false],
    ["Combien de députés compte le groupe RN ?", false],
])("reconnaît une demande de position (%s)", (question, expected) => expect(asksPosition(question)).toBe(expected));

describe("tableau final", () => {
    const prose = "{{groupe RN}}, {{groupe DR}} et {{groupe EPR}} sont pour, {{groupe SOC}} est partagé.";
    const table = "| Groupe | Camp |\n|---|---|\n| {{groupe RN}} | Favorable |\n| {{groupe DR}} | Favorable |\n| {{groupe EPR}} | Favorable |";
    const asked = { ...facts, positionAsked: true };

    it("est demandé quand des groupes sont comparés, avec tous ces groupes", () => {
        expect(reviewAnswer(prose, asked)[0]).toContain("RN, DR, EPR, SOC.");
        expect(reviewAnswer(`${prose}\n\n${table}`, asked)[0]).toContain("manque : SOC.");
        expect(reviewAnswer(`${prose}\n\n${table}\n| {{groupe SOC}} | Partagé |`, asked)).toEqual([]);
    });

    it("n'est pas demandé pour deux groupes, ni pour une autre question", () => {
        expect(reviewAnswer("{{groupe RN}} est pour, {{groupe SOC}} est contre.", asked)).toEqual([]);
        expect(reviewAnswer(prose, facts)).toEqual([]);
    });
});

it("fait corriger un nom et une citation absents des documents", () => {
    const remarks = reviewAnswer("Il est pour.", { ...facts, unseenNames: ["Julie Voynet"], unseenQuotes: ["plus chères"] });

    expect(remarks).toEqual([expect.stringContaining("Julie Voynet"), expect.stringContaining("« plus chères »")]);
});

it("fait croiser les contenus avant de donner une position", () => {
    expect(reviewAnswer("Il est pour.", { ...facts, measured: true, uncrossed: true })[0]).toContain("croiser");
});

it("fait chercher ce que la réponse dit ne pas avoir cherché", () => {
    expect(reviewAnswer("Je n'ai pas cherché les positions des autres groupes (LIOT, Horizons).", { ...facts, measured: true })).toHaveLength(1);
});

it("ne prend pas un amendement retiré pour un désaveu", () => {
    expect(reviewAnswer("L'amendement a été retiré par son auteur.", { ...facts, recalled: true })).toEqual([]);
});

it("signale les nombres introuvables, même après un comptage", () => {
    expect(reviewAnswer("57 questions.", { ...facts, measured: true, unverified: ["57"] })[0]).toContain("57");
});

it.each(["Le vote le plus récent date de mars.", "Il a voté pour, au plus tard en mai."])("laisse passer une réponse sans classement (%s)", (answer) => {
    expect(reviewAnswer(answer, facts)).toEqual([]);
});