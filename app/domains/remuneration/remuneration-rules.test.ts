import { palierRetenue, palierRetenueLabel, sortDeputesRemuneration, sortGroupesRemuneration } from "@/app/domains/remuneration/remuneration-rules";
import { DeputeRemunerationLigneDTO, GroupeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

const depute = (nom: string, brutMensuelMoyen: number) => ({ nom, brutMensuelMoyen }) as DeputeRemunerationLigneDTO;
const groupe = (groupeCode: string, brutMensuelMoyen: number) => ({ groupeCode, brutMensuelMoyen }) as GroupeRemunerationDTO;

describe("règles de la rémunération estimée", () => {
    it("palier de retenue d'après la fraction de l'indemnité de fonction", () => {
        expect(palierRetenue(0)).toBe("aucune");
        expect(palierRetenue(1 / 3)).toBe("tiers");
        expect(palierRetenue(2 / 3)).toBe("deux_tiers");
        expect(palierRetenueLabel("tiers")).toBe("1/3 de l'indemnité de fonction");
    });

    it("députés du mieux au moins bien payé, puis par nom", () => {
        const tries = sortDeputesRemuneration([depute("Zoé", 7637.39), depute("Ana", 7637.39), depute("Max", 12937.75), depute("Léa", 7128.23)]);
        expect(tries.map((d) => d.nom)).toEqual(["Max", "Ana", "Zoé", "Léa"]);
    });

    it("groupes du mieux au moins bien payé", () => {
        expect(sortGroupesRemuneration([groupe("RN", 7649.63), groupe("EPR", 7811.18), groupe("GDR", 7613.9)]).map((g) => g.groupeCode))
            .toEqual(["EPR", "RN", "GDR"]);
    });
});
