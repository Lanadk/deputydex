import {
    computeProfilAchievements,
    computeProfilAxes,
    computeProfilScore,
    DeputeProfilInput,
    logScore,
    profilTier,
    sortAxesByScore,
    sortHighlightedContributions,
} from "@/app/domains/deputes/profil/depute-profil-score";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";

const contribution = (over: Partial<DeputeDossierContributionDTO>): DeputeDossierContributionDTO => ({
    dossierUid: 'D', titre: 'Dossier', procedure: null, nbDeposes: 0, nbAdoptes: 0, nbCosignes: 0,
    isAuteurTexte: false, isCosignataireTexte: false, rapporteurs: [], derniereActivite: null, lienAN: '',
    ...over,
});

const input: DeputeProfilInput = {
    voteStats: {
        totalVotes: 3277, totalPour: 0, totalContre: 0, totalAbstentions: 0, totalNonVotants: 0,
        rebelVotesCount: 146, tauxFidelite: 96, tauxParticipation: 100,
        scrutinsVotables: 3277, votesExprimes: 3277, votesParDelegation: 0,
    },
    amendementStats: { totalDepose: 136, totalAdopte: 50, tauxAdoption: 37 },
    contributions: [contribution({ rapporteurs: [{ type: 'rapporteur', etape: '1ère lecture AN' }] }), contribution({ isAuteurTexte: true })],
    legislatures: [16, 17],
};

describe("profil de député (POC)", () => {
    it("scores each axis from 0 to 100", () => {
        const axes = Object.fromEntries(computeProfilAxes(input).map((a) => [a.id, a.score]));

        expect(axes).toEqual({
            assiduite: 100,      // 3 277 votes, plafonné
            cohesion: 96,
            amendements: 86,     // log(137) / log(301)
            efficacite: 74,      // 37 % × 2
            dossiers: 34,        // log(3) / log(301) = 19, +10 rapporteur, +5 auteur
            experience: 50,
        });
    });

    it("leaves an axis without data unscored, and ignores it in the profile score", () => {
        const axes = computeProfilAxes({ ...input, amendementStats: null });

        expect(axes.find((a) => a.id === 'amendements')?.score).toBeNull();
        expect(computeProfilScore(axes)).toBe(Math.round((100 + 96 + 34 + 50) / 4));
        expect(computeProfilScore([])).toBeNull();
    });

    it("uses a log scale capped at 100", () => {
        expect(logScore(0, 300)).toBe(0);
        expect(logScore(300, 300)).toBe(100);
        expect(logScore(5000, 300)).toBe(100);
    });

    it("maps a score to its tier", () => {
        expect([null, 39, 40, 60, 75, 90].map(profilTier))
            .toEqual(['commun', 'commun', 'peu-commun', 'rare', 'epique', 'legendaire']);
    });

    it("sorts axes from best to worst, without unscored ones", () => {
        const sorted = sortAxesByScore(computeProfilAxes({ ...input, amendementStats: null }));

        expect(sorted.map((a) => a.id)).toEqual(['assiduite', 'cohesion', 'experience', 'dossiers']);
    });

    it("grants the achievements whose rule is met", () => {
        const earned = computeProfilAchievements(input).filter((a) => a.earned).map((a) => a.id);

        expect(earned).toEqual(['pilier', 'frondeur', 'efficace', 'plume', 'rapporteur']);
    });

    it("puts rapporteur, then author, then the most amended dossiers first", () => {
        const sorted = sortHighlightedContributions([
            contribution({ dossierUid: 'a', nbDeposes: 50 }),
            contribution({ dossierUid: 'b', isAuteurTexte: true }),
            contribution({ dossierUid: 'c', rapporteurs: [{ type: null, etape: 'CMP' }] }),
            contribution({ dossierUid: 'd', nbDeposes: 80 }),
        ]);

        expect(sorted.map((c) => c.dossierUid)).toEqual(['c', 'b', 'd', 'a']);
    });
});
