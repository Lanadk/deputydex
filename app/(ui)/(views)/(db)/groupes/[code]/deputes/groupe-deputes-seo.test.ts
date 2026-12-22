import {
    buildGroupeDeputesBreadcrumbJsonLd,
    buildGroupeDeputesJsonLd,
    groupeDeputesDescription,
    groupeDeputesPath,
    groupeDeputesTitle,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/deputes/groupe-deputes-seo";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";

const deputes: DeputeListItemDTO[] = [
    { uid: "PA1", prenom: "Anne", nom: "Martin", groupeCode: "RN", groupeLabel: "Rassemblement National", photoPath: null },
    { uid: "PA2", prenom: null, nom: "Durand", groupeCode: "RN", groupeLabel: "Rassemblement National", photoPath: null },
];

describe("groupe-deputes-seo", () => {
    it("annonce l'effectif et le groupe dans le titre, au singulier pour un seul député", () => {
        expect(groupeDeputesTitle("La France insoumise - NFP", 71)).toBe("Les 71 députés du groupe La France insoumise - NFP");
        expect(groupeDeputesTitle("Non inscrits", 1)).toBe("Le député du groupe Non inscrits");
    });

    it("décrit la page avec la législature", () => {
        const description = groupeDeputesDescription("Rassemblement National", 123, 17);
        expect(description).toContain("Les 123 députés du groupe Rassemblement National");
        expect(description).toContain("17e législature");
    });

    it("chemin de la page", () => {
        expect(groupeDeputesPath("LFI-NFP")).toBe("/groupes/LFI-NFP/deputes");
    });

    it("liste chaque député avec le lien de sa fiche", () => {
        const data = buildGroupeDeputesJsonLd("Rassemblement National", deputes);
        expect(data["@type"]).toBe("ItemList");
        expect(data.numberOfItems).toBe(2);
        const items = data.itemListElement as { name: string; url: string }[];
        expect(items[0]).toMatchObject({ name: "Anne Martin", url: "https://deputedex.fr/deputes/PA1" });
        expect(items[1]!.name).toBe("Durand");
    });

    it("fil d'Ariane Accueil > Groupes > groupe > Députés", () => {
        const items = buildGroupeDeputesBreadcrumbJsonLd("RN", "Rassemblement National").itemListElement as { name: string }[];
        expect(items.map((i) => i.name)).toEqual(["Accueil", "Groupes", "Rassemblement National", "Députés"]);
    });
});
