import { buildProximiteRadar } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/paires.sections";
import { GroupeProximitePaireDTO } from "@/app/domains/groupes/dto/groupes-proximite.dto";

const paire = (a: string, b: string, taux: number): GroupeProximitePaireDTO => ({
    groupeACode: a,
    groupeALabel: a,
    groupeBCode: b,
    groupeBLabel: b,
    tauxProximite: taux,
    nbScrutinsCommuns: 100,
});

describe("buildProximiteRadar", () => {
    // Deux blocs : LFI/SOC proches, RN/DR proches, peu de proximité entre blocs.
    const paires = [
        paire("LFI", "SOC", 90),
        paire("RN", "DR", 80),
        paire("SOC", "DR", 30),
        paire("LFI", "DR", 10),
        paire("LFI", "RN", 5),
        paire("SOC", "RN", 20),
    ];

    it("un axe et une série par groupe", () => {
        const { axes, series } = buildProximiteRadar(paires);
        expect([...axes].sort()).toEqual(["DR", "LFI", "RN", "SOC"]);
        expect(series.map((s) => s.id)).toEqual(axes);
    });

    it("enchaîne les groupes de proche en proche, en partant du plus isolé", () => {
        // Moyennes : LFI 35, RN 35, SOC 46.7, DR 40 → LFI (premier à égalité, ordre alphabétique),
        // puis SOC (90), puis DR (30 > 20), puis RN.
        expect(buildProximiteRadar(paires).axes).toEqual(["LFI", "SOC", "DR", "RN"]);
    });

    it("symétrique, 100 % sur son propre axe", () => {
        const { axes, series } = buildProximiteRadar(paires);
        const soc = series.find((s) => s.id === "SOC")!;
        expect(soc.data[axes.indexOf("SOC")]).toBe(100);
        expect(soc.data[axes.indexOf("LFI")]).toBe(90);
        const lfi = series.find((s) => s.id === "LFI")!;
        expect(lfi.data[axes.indexOf("SOC")]).toBe(90);
    });

    it("0 pour une paire sans scrutin comparable", () => {
        const { axes, series } = buildProximiteRadar([paire("A", "B", 50), paire("B", "C", 60)]);
        expect(series.find((s) => s.id === "A")!.data[axes.indexOf("C")]).toBe(0);
    });

    it("vide sans paire", () => {
        expect(buildProximiteRadar([])).toEqual({ axes: [], series: [] });
    });
});
