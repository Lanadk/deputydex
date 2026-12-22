import {
    buildDeputeDescription,
    buildDeputeJsonLd,
    buildDeputeMetadata,
    buildDeputeTitle,
    DESCRIPTION_MAX,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

const identity: DeputeIdentityDTO = {
    uid: "PA1592",
    prenom: "Jeanne",
    nom: "Dupont",
    civilite: "Mme",
    dateNaissance: null,
    age: null,
    professionLibelle: "Avocate",
    professionCategorie: null,
    professionFamille: null,
    photoUrl: null,
    groupeCode: "EPR",
    groupeLabel: "Ensemble pour la République",
    groupeActif: true,
    region: "Nouvelle-Aquitaine",
    departement: "Gironde",
    numCirco: "1",
    legislature: 17,
    lienAN: "https://www.assemblee-nationale.fr/dyn/deputes/PA1592",
    lienHatvp: null,
};

describe("depute-seo", () => {
    it("met le nom en tête du titre et accorde le féminin", () => {
        expect(buildDeputeTitle(identity)).toBe("Jeanne Dupont, députée");
        expect(buildDeputeTitle({ ...identity, civilite: "M." })).toBe("Jeanne Dupont, député");
    });

    it("n'a pas de titre sans nom", () => {
        expect(buildDeputeTitle({ ...identity, prenom: null, nom: null })).toBeNull();
        expect(buildDeputeMetadata({ ...identity, prenom: null, nom: null })).toEqual({});
    });

    it("décrit groupe et circonscription, et omet ce qui manque", () => {
        const full = buildDeputeDescription(identity);
        expect(full).toContain("du groupe Ensemble pour la République");
        expect(full).toContain("1re circonscription, Gironde");

        const bare = buildDeputeDescription({ ...identity, groupeLabel: null, departement: null, region: null });
        expect(bare).not.toContain("groupe");
        expect(bare).not.toContain("circonscription");
    });

    it("tient dans la longueur affichée par Google, en sacrifiant d'abord la circonscription puis le groupe", () => {
        const long = { ...identity, groupeLabel: "La France insoumise - Nouveau Front Populaire - Gauche démocrate et républicaine - Outre-mer" };
        const description = buildDeputeDescription(long);
        expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
        expect(description).toContain("Jeanne Dupont, députée");
        expect(description).toContain("Votes, présence");
        expect(buildDeputeDescription(identity).length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    });

    it("annonce la photo du député pour les aperçus et le JSON-LD, seulement si le site la sert", () => {
        const avecPhoto = { ...identity, photoUrl: "/tribun/17/photos_deputes_nobg/299_Dupont.jpg" };
        const metadata = buildDeputeMetadata(avecPhoto);
        expect(metadata.openGraph?.images).toEqual([
            { url: "/tribun/17/photos_deputes_nobg/299_Dupont.jpg", width: 150, height: 192, alt: "Jeanne Dupont, députée" },
        ]);
        expect(metadata.twitter?.images).toEqual(["/tribun/17/photos_deputes_nobg/299_Dupont.jpg"]);
        expect(buildDeputeJsonLd(avecPhoto)!.image).toBe("https://deputedex.fr/tribun/17/photos_deputes_nobg/299_Dupont.jpg");

        for (const photoUrl of [null, "https://exemple.org/photo.jpg"]) {
            const sans = { ...identity, photoUrl };
            expect(buildDeputeMetadata(sans).openGraph?.images).toBeUndefined();
            expect(buildDeputeJsonLd(sans)!.image).toBeUndefined();
        }
    });

    it("pointe le canonical sur la fiche", () => {
        expect(buildDeputeMetadata(identity).alternates?.canonical).toBe("/deputes/PA1592");
    });

    it("produit un Person sans champs vides", () => {
        const data = buildDeputeJsonLd(identity)!;
        expect(data["@type"]).toBe("Person");
        expect(data.sameAs).toEqual([identity.lienAN]);
        expect(data.name).toBe("Jeanne Dupont");
    });
});
