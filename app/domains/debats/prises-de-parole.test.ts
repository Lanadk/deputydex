import { isErr } from "@/app/_shared/result-pattern/result";
import { compterMots } from "@/app/domains/debats/compter-mots";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import { perimetreSeance, perimetreType } from "@/app/domains/debats/prises-de-parole-perimetre";
import { milliersDeMotsParCamp, orateursEnTete } from "@/app/domains/debats/prises-de-parole-repartitions";
import { selectionnerParole } from "@/app/domains/debats/prises-de-parole-selection";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import type { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

const mesures = (nb_mots: number) => ({ nb_prises_de_parole: 1, nb_mots });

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

    it("classe les camps à prises de parole égales par nombre de mots", async () => {
        const result = await getPrisesDeParoleUseCase(repository([
            { camp: "SOC", nb_orateurs: 1, ...mesures(100) },
            { camp: "gouvernement", nb_orateurs: 1, ...mesures(300) },
        ], [
            { orateur_key: "PA9", acteur_uid: "PA9", orateur_nom: "Anne Martin", camp: "gouvernement", ...mesures(300) },
        ]), 17, "legislature");
        if (isErr(result)) throw new Error(result.error);
        const { camps, orateurs } = result.data;

        expect(milliersDeMotsParCamp(camps)).toEqual([{ label: "Gouvernement", value: 0.3 }, { label: "SOC", value: 0.1 }]);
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
    });

    it("filtre par groupe et par orateur, avec la part de l'ensemble", () => {
        const stats = prisesDeParoleDepuisEchange([parole({}), parole({ id: "2", acteurUid: "PA2", orateur: "Anne Martin", texte: "Oui." })]);
        const filtre = selectionnerParole(stats, { camp: "SOC", orateur: { nom: "Jean Dupont", acteurUid: "PA1" } });

        expect(filtre).toMatchObject({ prisesDeParole: { total: 1, part: 50 }, mots: { total: 3, part: 75 } });
        expect(selectionnerParole(stats, { camp: "RN", orateur: null }).lignes).toEqual([]);
    });

    it("retrouve la séance d'un débat et le périmètre d'un type", () => {
        expect(perimetreSeance("CRSANR5L17S2027O1N089-2")).toBe("CRSANR5L17S2027O1N089");
        expect(perimetreType("qag")).toBe("type:qag");
    });
});
