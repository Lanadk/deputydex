import { compterMots } from "@/app/domains/debats/compter-mots";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import { milliersDeMotsParCamp, orateursEnTete } from "@/app/domains/debats/prises-de-parole-repartitions";
import { selectionnerParole } from "@/app/domains/debats/prises-de-parole-selection";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

const parole = (over: Partial<ParoleDTO>): ParoleDTO => ({
    id: "1", acteurUid: "PA1", orateur: "M. Jean Dupont", photo: null, groupeCode: "SOC", gouvernement: false, rubrique: null,
    texte: "Un deux trois ?", ...over,
});

describe("prises de parole", () => {
    it("compte les mots sans les didascalies ni la ponctuation isolée", () => {
        expect(compterMots("Que faire ? (Applaudissements sur plusieurs bancs.) Agir !")).toBe(3);
        expect(compterMots("")).toBe(0);
    });

    it("nomme les camps et les orateurs en tête", () => {
        const mesures = (mots: number) => ({ prisesDeParole: 1, mots });
        const camps = [{ camp: "gouvernement", orateurs: 1, ...mesures(300) }, { camp: "SOC", orateurs: 1, ...mesures(100) }];
        const orateurs = [{ key: "PA9", acteurUid: "PA9", nom: "Anne Martin", camp: "gouvernement", ...mesures(300) }];

        expect(milliersDeMotsParCamp(camps)).toEqual([{ label: "Gouvernement", value: 0.3 }, { label: "SOC", value: 0.1 }]);
        expect(orateursEnTete(orateurs, { valeur: (o) => o.mots, nombre: 5, gouvernement: true }))
            .toEqual([{ label: "Anne Martin (Gouvernement)", value: 300 }]);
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
});
