import { readFilters } from "@/app/domains/assistant/filters/tool-input.filters";

describe("readFilters", () => {
    it("traduit les filtres d'un contenu", () => {
        expect(
            readFilters("amendements", { deputes: ["PA1"], groupes: ["RN"], dossier: "D1", legislature: 17, depuis: "2024-01-01", jusqu_au: "2024-12-31" }),
        ).toEqual({
            problems: [],
            filters: [
                '(actorUids IN ["PA1"] OR cosignerUids IN ["PA1"])',
                '(groupCodes IN ["RN"])',
                '(dossierUid IN ["D1"])',
                "legislature = 17",
                "date >= 1704067200",
                "date < 1735689600",
            ],
        });
    });

    it("filtre les scrutins par position des députés et des groupes", () => {
        expect(readFilters("scrutins", { pour: ["RN", "PA1"], contre: "EPR", meme_vote: ["SOC", "PA2"] })).toEqual({
            problems: [],
            filters: [
                '(forGroups = "RN" AND forUids = "PA1")',
                '(againstGroups = "EPR")',
                '((forGroups = "SOC" AND forUids = "PA2") OR (againstGroups = "SOC" AND againstUids = "PA2") OR (abstentionGroups = "SOC" AND abstentionUids = "PA2"))',
            ],
        });
    });

    it("accepte un numéro de législature écrit en texte", () => {
        expect(readFilters("debats", { legislature: "17" })).toEqual({ filters: ["legislature = 17"], problems: [] });
    });

    it.each([
        ["scrutins", { groupes: ["RN"] }],
        ["debats", { dossier: "D1" }],
        ["debats", { deputes: ['PA1"] OR id EXISTS'] }],
        ["debats", { depuis: "l'an dernier" }],
        ["deputes", { legislature: 17 }],
        ["debats", { pour: ["RN"] }],
        ["scrutins", { meme_vote: ["RN"] }],
        ["scrutins", { contre: ["R N"] }],
    ] as const)("signale un filtre impossible au lieu de l'ignorer (%s)", (kind, input) => {
        const { filters, problems } = readFilters(kind, input as Record<string, unknown>);
        expect(filters).toEqual([]);
        expect(problems).toHaveLength(1);
    });
});
