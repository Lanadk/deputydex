import {
    buildGroupeBreadcrumbJsonLd,
    buildGroupeDescription,
    buildGroupeJsonLd,
} from "@/app/(ui)/(views)/(db)/groupes/[code]/groupe-seo";
import { GroupeInfosDTO } from "@/app/domains/groupes/dto/groupe-infos.dto";

const infos: GroupeInfosDTO = {
    legislature: 17,
    groupeLabel: "Les Démocrates",
    groupeCode: "DEM",
    groupePosition: "Centre",
    groupeCountMembers: 36,
    groupeRank: 6,
    groupeYearOfCreation: "2017",
    groupeWebSite: "https://example.org/dem",
    groupeImg: "",
    groupePresidentFullName: "Marc Fesneau",
    groupeQualitySexLabel: "",
    groupeSeatsSharePercent: 6.2,
};

describe("groupe-seo", () => {
    it("décrit le groupe avec effectif et président", () => {
        expect(buildGroupeDescription(infos)).toBe(
            "Découvrez le groupe parlementaire Les Démocrates à l'Assemblée nationale : 36 membres, présidé par Marc Fesneau."
        );
    });

    it("produit une Organization rattachée à l'Assemblée", () => {
        const data = buildGroupeJsonLd(infos);
        expect(data["@type"]).toBe("Organization");
        expect(data.alternateName).toBe("DEM");
        expect(data.foundingDate).toBe("2017");
        expect(data.sameAs).toEqual(["https://example.org/dem"]);
        expect(data.leader).toEqual({ "@type": "Person", name: "Marc Fesneau" });
    });

    it("omet les champs absents", () => {
        const data = buildGroupeJsonLd({ ...infos, groupeYearOfCreation: null, groupeWebSite: null });
        expect(data).not.toHaveProperty("foundingDate");
        expect(data).not.toHaveProperty("sameAs");
    });

    it("fil d'Ariane Accueil > Groupes > groupe", () => {
        const items = buildGroupeBreadcrumbJsonLd(infos).itemListElement as { name: string }[];
        expect(items.map((i) => i.name)).toEqual(["Accueil", "Groupes", "Les Démocrates"]);
    });
});
