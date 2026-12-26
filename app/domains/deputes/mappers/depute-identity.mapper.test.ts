import { mapDeputeIdentityEntityToDTO } from "./depute-identity.mapper";
import { DeputeIdentityEntity } from "@/app/domains/deputes/entities/depute-identity.entity";

const entity = (legislature_fin: Date | null): DeputeIdentityEntity => ({
    uid: "PA1", prenom: "Jean", nom: "Dupont", civilite: "M.",
    date_naissance: new Date("1990-06-21T12:00:00Z"), legislature_fin,
    profession_libelle: null, profession_categorie: null, profession_famille: null, uri_hatvp: null,
    photo_path: null, groupe_code: null, groupe_label: null, groupe_actif: false,
    region: null, departement: null, num_circo: null,
});

describe("âge de la fiche député", () => {
    afterEach(() => jest.useRealTimers());

    it("est l'âge à la fin d'une législature terminée", () => {
        expect(mapDeputeIdentityEntityToDTO(entity(new Date("2022-06-21T12:00:00Z")), 15).age).toBe(32);
        expect(mapDeputeIdentityEntityToDTO(entity(new Date("2022-06-20T12:00:00Z")), 15).age).toBe(31);
    });

    it("est l'âge du jour pour la législature en cours", () => {
        jest.useFakeTimers().setSystemTime(new Date("2026-07-01T12:00:00Z"));

        expect(mapDeputeIdentityEntityToDTO(entity(null), 17).age).toBe(36);
    });
});