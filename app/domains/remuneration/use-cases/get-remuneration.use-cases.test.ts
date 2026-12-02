import {
    getAssembleeRemunerationUseCase,
    getDeputeRemunerationUseCase,
    getDeputesRemunerationUseCase,
    getGroupesRemunerationUseCase,
    getParticipationsSessionsUseCase,
    getRemunerationSimulationUseCase,
} from "@/app/domains/remuneration/use-cases/get-remuneration.use-cases";
import { IRemunerationRepository } from "@/app/domains/remuneration/repositories/IRemunerationRepository";
import {
    DeputeRemunerationDetailEntity,
    DeputeRemunerationLigneEntity,
    DeputeSimulationSessionEntity,
    GroupeRemunerationEntity,
    RemunerationSimulationDetailEntity,
} from "@/app/domains/remuneration/entities/remuneration.entity";

function makeRepository(overrides: Partial<IRemunerationRepository> = {}): IRemunerationRepository {
    return {
        getDepute: jest.fn().mockResolvedValue(null),
        getDeputes: jest.fn().mockResolvedValue([]),
        getGroupes: jest.fn().mockResolvedValue([]),
        getParticipationsSessions: jest.fn().mockResolvedValue([]),
        getAssemblee: jest.fn().mockResolvedValue(null),
        getSimulation: jest.fn().mockResolvedValue(null),
        ...overrides,
    };
}

const DETAIL: DeputeRemunerationDetailEntity = {
    synthese: {
        depute_uid: "PA1", legislature: 17,
        premier_jour: new Date("2024-07-01"), dernier_jour: new Date("2026-12-01"), en_mandat: true,
        mois_mandat: 29.03,
        indemnite_parlementaire_total: 221730.63, indemnites_speciales_total: 0, retenues_total: 1018.32, brut_total: 220712.31,
        brut_mensuel_moyen: 7602.32, brut_annuel_moyen: 91227.84,
        indemnite_base_mensuelle: 5931.95, indemnite_residence_mensuelle: 177.96, indemnite_fonction_mensuelle: 1527.48,
        indemnites_speciales_mensuelles: 0, retenue_mensuelle: 509.16, brut_mensuel: 7128.23,
        fonctions_actuelles: [], fonctions_exercees: ["Questeur"], sessions_avec_retenue: 1,
    },
    mois: [{ mois: new Date("2024-07-01"), jours_mandat: 31, jours_mois: 31, indemnites_speciales: 0, retenue_scrutins: 0, brut: 7637.39 }],
    sessions: [{
        session_libelle: "2026-2027", session_en_cours: true, jours_mandat: 62, scrutins_solennels: 5, non_votes_statutaires: 0,
        participations: 3, taux_participation: 60, fraction_retenue: 1 / 3, retenue_scrutins: 1018.32,
    }],
};

const ligne = (depute_uid: string, brut_mensuel_moyen: number): DeputeRemunerationLigneEntity => ({
    depute_uid, depute_full_name: depute_uid, depute_groupe_code: "RN", brut_mensuel_moyen, brut_mensuel: brut_mensuel_moyen,
    mois_mandat: 10, indemnites_speciales_total: 0, retenues_total: 0, indemnites_speciales_mensuelles: 0, fonctions_actuelles: [], en_mandat: true,
});

describe("getDeputeRemunerationUseCase", () => {
    it("synthèse, composantes du mois, annuel, mois et sessions en DTO", async () => {
        const repository = makeRepository({ getDepute: jest.fn().mockResolvedValue(DETAIL) });

        const result = await getDeputeRemunerationUseCase(repository, "PA1", 17);

        expect(repository.getDepute).toHaveBeenCalledWith("PA1", 17);
        if (!result.success) throw new Error("expected success");
        expect(result.data.mensuel).toEqual({
            indemniteBase: 5931.95, indemniteResidence: 177.96, indemniteFonction: 1527.48, indemniteParlementaire: 7637.39,
            indemnitesSpeciales: 0, retenue: 509.16, brut: 7128.23,
        });
        expect(result.data.brutAnnuel).toBe(85538.76);
        expect(result.data.premierJour).toBe("2024-07-01");
        expect(result.data.mois).toEqual([{ mois: "2024-07", joursMandat: 31, joursMois: 31, indemnitesSpeciales: 0, retenue: 0, brut: 7637.39 }]);
        expect(result.data.sessions[0]).toEqual(expect.objectContaining({ session: "2026-2027", enCours: true, palier: "tiers", retenue: 1018.32 }));
    });

    it("NOT_FOUND sans mandat ; DB_ERROR si le repository échoue", async () => {
        expect(await getDeputeRemunerationUseCase(makeRepository(), "PA1", 17)).toEqual({ success: false, error: "NOT_FOUND" });
        jest.spyOn(console, "error").mockImplementation(() => {});
        const enPanne = makeRepository({ getDepute: jest.fn().mockRejectedValue(new Error("DB down")) });
        expect(await getDeputeRemunerationUseCase(enPanne, "PA1", 17)).toEqual({ success: false, error: "DB_ERROR" });
    });
});

describe("getDeputesRemunerationUseCase", () => {
    it("du mieux au moins bien payé ; écart mensuel moyen = (spéciales − retenues) ÷ mois", async () => {
        const repository = makeRepository({
            getDeputes: jest.fn().mockResolvedValue([
                ligne("PA_BAS", 7128.23),
                { ...ligne("PA_HAUT", 12937.75), indemnites_speciales_total: 53003.6 },
            ]),
        });

        const result = await getDeputesRemunerationUseCase(repository, 17);

        if (!result.success) throw new Error("expected success");
        expect(result.data.map((d) => [d.uid, d.ecartMensuelMoyen])).toEqual([["PA_HAUT", 5300.36], ["PA_BAS", 0]]);
    });
});

describe("getParticipationsSessionsUseCase", () => {
    it("taux, écart au seuil et zone par point ; sessions dans l'ordre chronologique", async () => {
        const ligne = (uid: string, session: string, participations: number) => ({
            depute_uid: uid, depute_full_name: uid, depute_groupe_code: "RN", session_libelle: session, votes: 42, participations,
        });
        const repository = makeRepository({
            getParticipationsSessions: jest.fn().mockResolvedValue([ligne("PA1", "2025-2026", 27), ligne("PA2", "2024-2025", 30)]),
        });

        const result = await getParticipationsSessionsUseCase(repository, 17);

        if (!result.success) throw new Error("expected success");
        expect(result.data.sessions).toEqual(["2024-2025", "2025-2026"]);
        expect(result.data.points[0]).toEqual(expect.objectContaining({ uid: "PA1", taux: 64.3, ecart: -1, zone: "retenue" }));
        expect(result.data.points[1]).toEqual(expect.objectContaining({ ecart: 2, zone: "juste" }));
    });
});

describe("getGroupesRemunerationUseCase / getAssembleeRemunerationUseCase", () => {
    it("groupes triés ; Assemblée NOT_FOUND sans donnée", async () => {
        const g = (code: string, brut: number): GroupeRemunerationEntity => ({
            groupe_code: code, groupe_label: null, nb_deputes: 1, brut_mensuel_moyen: brut, indemnites_speciales_mensuelles_moyennes: 0,
            retenue_mensuelle_moyenne: 0, nb_deputes_avec_retenue: 0, brut_total: 0, retenues_total: 0,
        });
        const repository = makeRepository({ getGroupes: jest.fn().mockResolvedValue([g("RN", 7649.63), g("EPR", 7811.18)]) });

        const groupes = await getGroupesRemunerationUseCase(repository, 17);
        if (!groupes.success) throw new Error("expected success");
        expect(groupes.data.map((x) => [x.groupeCode, x.groupeLabel])).toEqual([["EPR", "EPR"], ["RN", "RN"]]);
        expect(await getAssembleeRemunerationUseCase(repository, 17)).toEqual({ success: false, error: "NOT_FOUND" });
    });
});

describe("getRemunerationSimulationUseCase", () => {
    const point = (uid: string, session: string, fractionSimulee: number): DeputeSimulationSessionEntity => ({
        depute_uid: uid, depute_full_name: null, depute_groupe_code: "RN", session_libelle: session,
        votes_solennels: 40, participations_solennels: 36, votes: 4000, participations: 1000,
        fraction_retenue: 0, fraction_retenue_simulee: fractionSimulee,
    });
    const SIMULATION: RemunerationSimulationDetailEntity = {
        synthese: {
            legislature: 17, nb_cas: 1178,
            nb_cas_retenue: 16, nb_cas_retenue_deux_tiers: 3,
            nb_cas_retenue_simulee: 1168, nb_cas_retenue_deux_tiers_simulee: 1118,
            taux_solennels_moyen: 89.8, taux_participation_moyen: 25.5,
            nb_deputes_avec_retenue: 130, nb_deputes_avec_retenue_simulee: 648,
            retenues_total: 247714.58, retenues_simulees_total: 14739896.07,
        },
        points: [point("PA1", "2025-2026", 2 / 3), point("PA2", "2024-2025", 1 / 3)],
    };

    it("parts des cas réelles et simulées, taux et paliers par point ; sessions dans l'ordre chronologique", async () => {
        const repository = makeRepository({ getSimulation: jest.fn().mockResolvedValue(SIMULATION) });

        const result = await getRemunerationSimulationUseCase(repository, 17);

        expect(repository.getSimulation).toHaveBeenCalledWith(17);
        if (!result.success) throw new Error("expected success");
        expect(result.data.reel).toEqual(expect.objectContaining({ partRetenue: 1.4, partRetenueDeuxTiers: 0.3, nbDeputesAvecRetenue: 130 }));
        expect(result.data.simule).toEqual(expect.objectContaining({ partRetenue: 99.2, partRetenueDeuxTiers: 94.9, retenuesTotal: 14739896.07 }));
        expect(result.data.sessions).toEqual(["2024-2025", "2025-2026"]);
        expect(result.data.points[0]).toEqual(expect.objectContaining({
            uid: "PA1", nom: "PA1", tauxSolennels: 90, taux: 25, palier: "aucune", palierSimule: "deux_tiers",
        }));
        expect(result.data.points[1]?.palierSimule).toBe("tiers");
    });

    it("NOT_FOUND sans donnée pour la législature", async () => {
        expect(await getRemunerationSimulationUseCase(makeRepository(), 17)).toEqual({ success: false, error: "NOT_FOUND" });
    });
});
