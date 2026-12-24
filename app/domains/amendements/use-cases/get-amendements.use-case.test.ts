import { getAmendementsUseCase } from "@/app/domains/amendements/use-cases/get-amendements.use-case";
import { IAmendementsRepository } from "@/app/domains/amendements/repositories/IAmendementsRepository";

const issues = (nb_deposes: number) => ({
    nb_deposes, nb_adoptes: 1, nb_rejetes: 0, nb_tombes: 0, nb_non_soutenus: 0, nb_retires: 0, nb_irrecevables: 0,
    nb_en_cours: 0, taux_adoption: 50,
});
const groupe = (code: string, n: number, en_rapporteur: boolean) => ({ ...issues(n), groupe_uid: code, groupe_code: code, en_rapporteur });

const repository = (surcharges: Partial<IAmendementsRepository> = {}): IAmendementsRepository => ({
    getTotal: jest.fn().mockResolvedValue(null),
    getGroupes: jest.fn().mockResolvedValue([]),
    getDeputes: jest.fn().mockResolvedValue([]),
    getDossiers: jest.fn().mockResolvedValue([]),
    getCosignatures: jest.fn().mockResolvedValue([]),
    ...surcharges,
});

describe("getAmendementsUseCase", () => {
    it("sépare les rapporteurs et classe par volume", async () => {
        const result = await getAmendementsUseCase(repository({
            getGroupes: jest.fn().mockResolvedValue([groupe("A", 2, false), groupe("B", 9, false), groupe("A", 1, true)]),
            getCosignatures: jest.fn().mockResolvedValue([
                { groupe_code: "A", cosignataire_code: "B", nb_amendements: 1, part: 5 },
                { groupe_code: "B", cosignataire_code: "A", nb_amendements: 1, part: 20 },
            ]),
        }), 17);

        expect(result).toMatchObject({
            data: {
                total: null,
                groupes: { enSonNom: [{ groupeCode: "B" }, { groupeCode: "A" }], rapporteurs: [{ groupeCode: "A", deposes: 1 }] },
                cosignatures: [{ part: 20 }, { part: 5 }],
            },
        });
    });

    it("signale une panne de base", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        const result = await getAmendementsUseCase(repository({ getTotal: jest.fn().mockRejectedValue(new Error("panne")) }), 17);

        expect(result).toMatchObject({ error: "DB_ERROR" });
    });
});
