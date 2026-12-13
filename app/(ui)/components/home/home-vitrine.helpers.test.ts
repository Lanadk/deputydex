import { chiffresVitrine, libelleNombreStatistiques } from "@/app/(ui)/components/home/home-vitrine.helpers";
import { LegislatureChiffresDTO } from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";

const CHIFFRES: LegislatureChiffresDTO = {
    legislature: 17, debut: "2024-07-18", fin: null, dureeJours: 1858,
    scrutins: 10234, deputesAyantSiege: 612, gouvernements: 4, entreesEnCours: 35, entreesParMotif: [],
};

const groupe = (code: string, membres: number): GroupeCardDTO => ({
    groupeId: code, groupeCode: code, groupeLabel: code, groupePresidentFullName: "", groupeQualitySexLabel: "",
    groupeCountMembers: membres, groupeHref: `/groupes/${code}`, groupeImg: null, groupePosition: null,
});

describe("chiffresVitrine", () => {
    it("un chiffre par rubrique : sièges occupés = somme des effectifs, groupes non vides", () => {
        const c = chiffresVitrine(CHIFFRES, [groupe("RN", 123), groupe("EPR", 92), groupe("VIDE", 0)]);

        expect(c.hemicycle).toEqual({ valeur: 215, libelle: "sièges occupés" });
        expect(c.deputes).toEqual({ valeur: 612, libelle: "députés ont siégé" });
        expect(c.groupes).toEqual({ valeur: 2, libelle: "groupes politiques" });
        expect(c.scrutins).toEqual({ valeur: 10234, libelle: "scrutins publics" });
        expect(c.gouvernements).toEqual({ valeur: 4, libelle: "gouvernements" });
        expect(c.duree).toBe("depuis 1 858 jours");
        expect(c.parGroupe.map((g) => g.code)).not.toContain("VIDE");
    });

    it("législature terminée, un seul gouvernement : libellés au singulier et durée totale", () => {
        const c = chiffresVitrine({ ...CHIFFRES, gouvernements: 1, dureeJours: 700, fin: "2024-06-09" }, [groupe("RN", 1)]);

        expect(c.gouvernements.libelle).toBe("gouvernement");
        expect(c.groupes.libelle).toBe("groupe politique");
        expect(c.duree).toBe("700 jours de législature");
    });

    it("rien de chargé : aucun chiffre", () => {
        const c = chiffresVitrine(null, []);

        expect([c.hemicycle, c.deputes, c.groupes, c.scrutins, c.gouvernements].map((x) => x.valeur)).toEqual([null, null, null, null, null]);
        expect(c.duree).toBeNull();
    });
});

describe("libelleNombreStatistiques", () => {
    it.each([
        [78, "Plus de 70 statistiques calculées"],
        [70, "70 statistiques calculées"],
        [12, "Plus de 10 statistiques calculées"],
        [3, "3 statistiques calculées"],
        [1, "1 statistique calculée"],
    ])("%i → %s", (total, attendu) => {
        expect(libelleNombreStatistiques(total)).toBe(attendu);
    });
});