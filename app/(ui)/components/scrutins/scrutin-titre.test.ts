import { shortScrutinTitre } from "@/app/(ui)/components/scrutins/scrutin-titre";

describe("shortScrutinTitre", () => {
    it("retire le nom du texte et garde la lecture", () => {
        expect(shortScrutinTitre("l'amendement n° 16 de M. Un à l'article premier de la proposition de loi visant à maintenir les pharmacies (première lecture)."))
            .toBe("L'amendement n° 16 de M. Un à l'article premier (première lecture)");
        expect(shortScrutinTitre("l'ensemble du projet de loi de finances pour 2026 (nouvelle lecture).")).toBe("L'ensemble du texte (nouvelle lecture)");
        expect(shortScrutinTitre("l'article 2 du projet de loi de finances pour 2026.")).toBe("L'article 2");
    });

    it("laisse entier un titre d'une autre forme", () => {
        expect(shortScrutinTitre("la motion de censure déposée par Mme Deux.")).toBe("La motion de censure déposée par Mme Deux.");
    });
});
