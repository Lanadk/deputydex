/** @jest-environment node */
import type { PresenceRateEntity } from "@/app/domains/search/entities/presence-rate.entity";
import { detectRankingUseCase } from "@/app/domains/search/use-cases/detect-ranking.use-case";
import { rankPresenceUseCase } from "@/app/domains/search/use-cases/rank-presence.use-case";

describe("detectRankingUseCase", () => {
    it.each([
        ["qui etait le plus absent en 2024", "presence", "lowest"],
        ["les deputes les moins presents", "presence", "lowest"],
        ["qui est le plus present", "presence", "highest"],
        ["quel depute est le moins absent", "presence", "highest"],
        ["qui vote le moins", "participation", "lowest"],
        ["qui a le plus vote", "participation", "highest"],
        ["classement des absences", "presence", "lowest"],
    ])("reads « %s »", (sentence, measure, order) => {
        expect(detectRankingUseCase(sentence)).toEqual({ measure, order });
    });

    it.each(["presence de marine le pen", "le groupe le plus absent", "qui parle le plus des loups"])(
        "does not rank deputies for « %s »",
        (sentence) => {
            expect(detectRankingUseCase(sentence)).toBeNull();
        },
    );
});

describe("rankPresenceUseCase", () => {
    const rate = (uid: string, presence: number, expectedDays = 100, groupCode = "RN"): PresenceRateEntity => ({
        uid,
        firstName: "Ada",
        lastName: uid,
        groupCode,
        expectedDays,
        presence,
        participation: null,
        presidedAssembly: false,
    });
    const rates = [rate("A", 80), rate("B", 30), rate("C", 5, 4), rate("D", 50, 100, "SOC")];
    const request = { measure: "presence", order: "lowest" } as const;
    const options = { period: { year: 2024 }, groupCodes: [], actorUids: null, top: null };

    it("lists the most absent first, leaving out very short terms", () => {
        const ranking = rankPresenceUseCase(rates, request, options);

        expect(ranking.title).toBe("Députés les plus absents en 2024");
        expect(ranking.rows.map((row) => [row.uid, row.rate])).toEqual([
            ["B", 70],
            ["D", 50],
            ["A", 20],
        ]);
    });

    it.each(["highest", "lowest"] as const)("leaves the president of the Assembly out of the participation ranking (%s)", (order) => {
        const voters = [
            { ...rate("A", 80), participation: 70 },
            { ...rate("B", 30), participation: 5 },
            { ...rate("P", 50), participation: order === "highest" ? 100 : 0.2, presidedAssembly: true },
        ];

        const ranking = rankPresenceUseCase(voters, { measure: "participation", order }, options);

        expect(ranking.rows.map((row) => row.uid)).toEqual(order === "highest" ? ["A", "B"] : ["B", "A"]);
    });

    it("keeps the president of the Assembly in the presence ranking", () => {
        const ranking = rankPresenceUseCase([{ ...rate("P", 50), presidedAssembly: true }], request, options);

        expect(ranking.rows.map((row) => row.uid)).toEqual(["P"]);
    });

    it("keeps the group asked for", () => {
        const ranking = rankPresenceUseCase(rates, request, { ...options, groupCodes: ["SOC"] });

        expect(ranking.rows.map((row) => row.uid)).toEqual(["D"]);
    });
});
