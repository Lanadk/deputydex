import { sortGroupesVotesBilan, totalPositions, votesBilanPositions, votesExprimes } from "@/app/domains/groupes/votes-bilan";
import { GroupeVotesBilanDTO } from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";

const bilan = (groupeCode: string, overrides: Partial<GroupeVotesBilanDTO> = {}): GroupeVotesBilanDTO => ({
    groupeCode, groupeLabel: groupeCode, nbScrutins: 10, nbScrutinsParticipes: 8,
    pour: 5, contre: 4, abstention: 3, nonVotant: 2, absent: 1,
    ...overrides,
});

describe("bilan des votes d'un groupe", () => {
    it("liste les cinq positions dans l'ordre pour, contre, abstention, non-votant, absent", () => {
        expect(votesBilanPositions(bilan("RN"))).toEqual([
            { position: "pour", label: "Pour", value: 5 },
            { position: "contre", label: "Contre", value: 4 },
            { position: "abstention", label: "Abstention", value: 3 },
            { position: "non_votant", label: "Non-votant", value: 2 },
            { position: "absent", label: "Absent", value: 1 },
        ]);
    });

    it("votes exprimés = pour + contre + abstention ; total = toutes les positions", () => {
        expect(votesExprimes(bilan("RN"))).toBe(12);
        expect(totalPositions(bilan("RN"))).toBe(15);
    });

    it("range les groupes de la gauche vers la droite de l'hémicycle", () => {
        const tries = sortGroupesVotesBilan([bilan("RN"), bilan("EPR"), bilan("LFI-NFP"), bilan("NOUVEAU")]);
        expect(tries.map((b) => b.groupeCode)).toEqual(["LFI-NFP", "EPR", "RN", "NOUVEAU"]);
    });
});
