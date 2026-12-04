import { mapDeputesCardToDTO } from "@/app/domains/deputes/mappers/deputes-cards.mapper";
import { DeputesCardEntity } from "@/app/domains/deputes/entities/deputes-cards.entity";

function makeEntity(overrides: Partial<DeputesCardEntity> = {}): DeputesCardEntity {
    return {
        depute_uid: "PA1",
        depute_full_name: "Jean Dupont",
        depute_groupe_code: "RN",
        depute_image: "/img/PA1.png",
        depute_role: "Président",
        ...overrides,
    };
}

describe("mapDeputesCardToDTO", () => {
    it("maps the card row", () => {
        expect(mapDeputesCardToDTO(makeEntity())).toEqual({
            deputeUID: "PA1",
            deputeFullName: "Jean Dupont",
            deputeGroupeCode: "RN",
            deputeImage: "/img/PA1.png",
            deputeRole: "Président",
        });
    });

    it("keeps a missing role as null", () => {
        expect(mapDeputesCardToDTO(makeEntity({ depute_role: null })).deputeRole).toBeNull();
    });
});
