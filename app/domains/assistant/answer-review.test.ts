import { reviewAnswer } from "@/app/domains/assistant/answer-review";

const facts = { unverified: [], measured: false, searched: true };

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

it("signale les nombres introuvables, même après un comptage", () => {
    expect(reviewAnswer("57 questions.", { ...facts, measured: true, unverified: ["57"] })[0]).toContain("57");
});

it.each(["Le vote le plus récent date de mars.", "Il a voté pour, au plus tard en mai."])("laisse passer une réponse sans classement (%s)", (answer) => {
    expect(reviewAnswer(answer, facts)).toEqual([]);
});