import { getMesuresMethodologieUseCase } from "@/app/domains/datasets/use-cases/get-mesures-methodologie.use-case";
import type { MesuresLegislatureEntity } from "@/app/domains/datasets/entities/mesures-methodologie.entity";

const ligne = (legislature: number): MesuresLegislatureEntity => ({
    legislature, donnees_au: new Date("2001-01-20T00:00:00Z"), effectif_moyen: 10, taux_presence: 50, taux_participation_scrutins: 20,
    votes_exprimes: 100, votes_par_delegation: 10, jours_seance_sans_scrutin: 2, orateurs_moyens_sans_scrutin: 3,
    presence_mediane: 55, presence_min: 10, presence_max: 90, jours_annonces_non_tenus: 1, positions_publiees: 40, positions_contredites: 1,
});

describe("getMesuresMethodologieUseCase", () => {
    it("rend les législatures dans l'ordre et les seuils du score par thème", async () => {
        const result = await getMesuresMethodologieUseCase({
            getMesures: async () => [ligne(99), ligne(98)],
            getSeuilsScore: async () => [{ theme: "commission", seuil: 10 }],
        });
        expect(result.success && result.data.legislatures.map((l) => [l.legislature, l.donneesAu])).toEqual([[98, "2001-01-20"], [99, "2001-01-20"]]);
        expect(result.success && result.data.seuilsScore).toEqual({ commission: 10 });
    });

    it("signale un échec de lecture", async () => {
        const result = await getMesuresMethodologieUseCase({
            getMesures: async () => { throw new Error("base indisponible"); },
            getSeuilsScore: async () => [],
        });
        expect(result.success).toBe(false);
    });
});
