import { effectifsDesGroupes } from "@/app/domains/groupes/groupes-effectifs";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";

const carte = (groupeCode: string, groupeCountMembers: number) => ({ groupeCode, groupeCountMembers }) as GroupeCardDTO;

describe("effectifsDesGroupes", () => {
    it("additionne les députés de tous les groupes et ne compte pas les non-inscrits comme un groupe", () => {
        const cartes = [carte("RN", 120), carte("LFI-NFP", 71), carte("NI-17", 3)];
        expect(effectifsDesGroupes(cartes)).toEqual({ deputes: 194, groupes: 2 });
    });

    it("renvoie zéro pour aucune carte", () => {
        expect(effectifsDesGroupes([])).toEqual({ deputes: 0, groupes: 0 });
    });
});