import {
    palierRetenue,
    palierRetenueLabel,
    palierSelonParticipation,
    seuilsParticipation,
    sortDeputesRemuneration,
    sortGroupesRemuneration,
    zoneSeuil,
} from "@/app/domains/remuneration/remuneration-rules";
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

    it("seuils d'une session : 2/3 et la moitié atteints exactement ne déclenchent pas le palier", () => {
        // 42 votes : 28 ou plus → rien ; 21 à 27 → un tiers ; 20 ou moins → deux tiers.
        expect(seuilsParticipation(42)).toEqual({ sansRetenue: 28, retenueTiers: 21 });
        // 77 votes : 2/3 = 51,33 → 52 ; moitié = 38,5 → 39.
        expect(seuilsParticipation(77)).toEqual({ sansRetenue: 52, retenueTiers: 39 });
    });

    it("zone autour du seuil : retenue sous 2/3, juste au-dessus jusqu'à 2 votes de marge, confortable au-delà", () => {
        // 42 votes : seuil 28.
        expect([27, 28, 30, 31].map((p) => zoneSeuil(p, 42))).toEqual(["retenue", "juste", "juste", "confortable"]);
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

describe("palierSelonParticipation", () => {
    it("suit les seuils stricts de l'art. 159", () => {
        expect(palierSelonParticipation(8, 12)).toBe("aucune");
        expect(palierSelonParticipation(7, 12)).toBe("tiers");
        expect(palierSelonParticipation(6, 12)).toBe("tiers");
        expect(palierSelonParticipation(5, 12)).toBe("deux_tiers");
    });
});
