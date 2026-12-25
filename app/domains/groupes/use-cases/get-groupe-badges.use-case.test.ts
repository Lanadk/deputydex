import { getGroupeBadgesUseCase } from "@/app/domains/groupes/use-cases/get-groupe-badges.use-case";
import { IGroupeBadgesRepository } from "@/app/domains/groupes/repositories/IGroupeBadgesRepository";

const repository = (getBadges: jest.Mock): IGroupeBadgesRepository => ({ getBadges });

describe("getGroupeBadgesUseCase", () => {
    it("renvoie les badges du groupe, dans l'ordre du référentiel", async () => {
        const entity = (badge: string) => ({
            badge, label: badge, description: "Règle", shape: "etoile", earned_on: null, times_earned: null, history: null,
            threshold: 10, unit: "count" as const, current_value: null, legislature: null,
        });
        const getBadges = jest.fn().mockResolvedValue([entity("united"), entity("lawmaker")]);

        const result = await getGroupeBadgesUseCase(repository(getBadges), "RN");

        expect(getBadges).toHaveBeenCalledWith("RN");
        if (!result.success) throw new Error("expected success");
        expect(result.data.map((b) => b.id)).toEqual(["united", "lawmaker"]);
    });

    it("DB_ERROR quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const getBadges = jest.fn().mockRejectedValue(new Error("DB down"));

        expect(await getGroupeBadgesUseCase(repository(getBadges), "RN")).toEqual({ success: false, error: "DB_ERROR" });
    });
});
