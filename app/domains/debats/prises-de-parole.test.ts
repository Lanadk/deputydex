import { isErr } from "@/app/_shared/result-pattern/result";
import { formatDuree } from "@/app/_shared/utils/duree";
import { compterMots } from "@/app/domains/debats/compter-mots";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import { perimetreSeance } from "@/app/domains/debats/prises-de-parole-perimetre";
import { heuresParCamp, milliersDeMotsParCamp, orateursEnTete } from "@/app/domains/debats/prises-de-parole-repartitions";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import type { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

const mesures = (nb_mots: number, temps: number | null) =>
    ({ nb_prises_de_parole: 1, nb_mots, nb_mots_chronometres: temps === null ? 0 : nb_mots, temps_de_parole_secondes: temps });

const repository = (camps: unknown[], orateurs: unknown[] = []) => ({
    getPrisesDeParoleCamps: jest.fn().mockResolvedValue(camps),
    getPrisesDeParoleOrateurs: jest.fn().mockResolvedValue(orateurs),
}) as unknown as IDebatsRepository;

const parole = (over: Partial<ParoleDTO>): ParoleDTO => ({
    id: "1", acteurUid: "PA1", orateur: "M. Jean Dupont", photo: null, groupeCode: "SOC", gouvernement: false, rubrique: null,
    texte: "Un deux trois ?", ...over,
});

describe("prises de parole", () => {
    it("compte les mots sans les didascalies ni la ponctuation isolée", () => {
        expect(compterMots("Que faire ? (Applaudissements sur plusieurs bancs.) Agir !")).toBe(3);
        expect(compterMots("")).toBe(0);
    });

    it("classe les camps par mots et dit sur quelle part porte le temps", async () => {
        const result = await getPrisesDeParoleUseCase(repository([
            { camp: "SOC", nb_orateurs: 1, ...mesures(100, null) },
            { camp: "gouvernement", nb_orateurs: 1, ...mesures(300, 7200) },
        ], [
            { orateur_key: "PA9", acteur_uid: "PA9", orateur_nom: "Anne Martin", camp: "gouvernement", ...mesures(300, 7200) },
        ]), 17, "legislature");
        if (isErr(result)) throw new Error(result.error);
        const { camps, orateurs, partChronometree } = result.data;

        expect(partChronometree).toBe(75);
        expect(milliersDeMotsParCamp(camps)).toEqual([{ label: "Gouvernement", value: 0.3 }, { label: "SOC", value: 0.1 }]);
        expect(heuresParCamp(camps)).toEqual([{ label: "Gouvernement", value: 2 }, { label: "SOC", value: 0 }]);
        expect(orateursEnTete(orateurs, { valeur: (o) => o.mots, nombre: 5, gouvernement: true }))
            .toEqual([{ label: "Anne Martin (Gouvernement)", value: 300 }]);
    });

    it("rien de calculé : NOT_FOUND", async () => {
        expect(await getPrisesDeParoleUseCase(repository([]), 17, "x")).toMatchObject({ error: "NOT_FOUND" });
    });

    it("mesure l'échange d'une question, camp par camp", () => {
        const stats = prisesDeParoleDepuisEchange([
            parole({}),
            parole({ id: "2", acteurUid: null, orateur: "Ministère : Logement", groupeCode: null, gouvernement: true, texte: "Agir." }),
            parole({ id: "3", acteurUid: null, orateur: "M. Paul Autre", groupeCode: null, texte: "Oui." }),
        ]);

        expect(stats.camps.map((c) => [c.camp, c.mots, c.orateurs])).toEqual([["SOC", 3, 1], ["autres", 1, 1], ["gouvernement", 1, 1]]);
        expect(stats.partChronometree).toBeNull();
    });

    it("retrouve la séance d'un débat et écrit les durées", () => {
        expect(perimetreSeance("CRSANR5L17S2027O1N089-2")).toBe("CRSANR5L17S2027O1N089");
        expect([formatDuree(45), formatDuree(720), formatDuree(11100)]).toEqual(["45 s", "12 min", "3 h 05"]);
    });
});
