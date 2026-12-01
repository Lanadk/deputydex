import { bilanGroupesChart, partDesPositions, presentsAbsentsGroupesChart, scrutinsParticipes } from "@/app/(ui)/_shared/statistics/votes-bilan/votes-bilan.helpers";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";

const bilan = (groupeCode: string, overrides: Partial<GroupeVotesBilanDTO> = {}): GroupeVotesBilanDTO => ({
    groupeCode, groupeLabel: groupeCode, nbScrutins: 10040, nbScrutinsParticipes: 9958,
    pour: 5, contre: 4, abstention: 3, nonVotant: 2, absent: 6,
    ...overrides,
});

describe("bilan des votes — mise en forme", () => {
    it("scrutins participés sur scrutins tenus, en nombres français", () => {
        expect(scrutinsParticipes(bilan("SOC"))).toBe("9 958 sur 10 040");
    });

    it("une barre par groupe, les cinq positions empilées", () => {
        expect(bilanGroupesChart([bilan("SOC")])).toEqual({
            data: [{ label: "SOC", pour: 5, contre: 4, abstention: 3, non_votant: 2, absent: 6 }],
            series: [
                { dataKey: "pour", label: "Pour", stack: "votes" },
                { dataKey: "contre", label: "Contre", stack: "votes" },
                { dataKey: "abstention", label: "Abstention", stack: "votes" },
                { dataKey: "non_votant", label: "Non-votant", stack: "votes" },
                { dataKey: "absent", label: "Absent", stack: "votes" },
            ],
        });
    });

    it("sans les absents sur demande", () => {
        const { data, series } = bilanGroupesChart([bilan("SOC")], { avecAbsents: false });
        expect(data[0]).not.toHaveProperty("absent");
        expect(series.map((s) => s.dataKey)).toEqual(["pour", "contre", "abstention", "non_votant"]);
    });

    it("présents (exprimés + non-votants) empilés avec les absents", () => {
        expect(presentsAbsentsGroupesChart([bilan("SOC")])).toEqual({
            data: [{ label: "SOC", presents: 14, absents: 6 }],
            series: [
                { dataKey: "presents", label: "Présents (pour, contre, abstention, non-votant)", stack: "positions" },
                { dataKey: "absents", label: "Absents", stack: "positions" },
            ],
        });
    });

    it("en pourcentage : chaque barre fait 100 %, groupe sans position à 0", () => {
        const { data } = presentsAbsentsGroupesChart([
            bilan("SOC"),
            bilan("RN", { pour: 1, contre: 1, abstention: 0, nonVotant: 0, absent: 1 }),
            bilan("LIOT", { pour: 0, contre: 0, abstention: 0, nonVotant: 0, absent: 0 }),
        ], { enPourcentage: true });
        expect(data).toEqual([
            { label: "SOC", presents: 70, absents: 30 },
            { label: "RN", presents: 66.7, absents: 33.3 },
            { label: "LIOT", presents: 0, absents: 0 },
        ]);
    });

    it("part d'une valeur dans toutes les positions ; « — » sans position", () => {
        expect(partDesPositions(bilan("SOC"), 6)).toBe("30 %");
        expect(partDesPositions(bilan("SOC", { pour: 0, contre: 0, abstention: 0, nonVotant: 0, absent: 0 }), 0)).toBe("—");
    });
});
