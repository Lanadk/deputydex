import { mapLegislaturePariteMensuelleToPointDTO } from "@/app/domains/legislatures/mappers/legislature-parite-mensuelle.mapper";

describe("mapLegislaturePariteMensuelleToPointDTO", () => {
    it("rend la date du point et la part des femmes", () => {
        const row = { date_point: new Date("2017-06-21"), pct_femmes: 38.8, pct_femmes_moyen: 40.2, terminee: true };

        expect(mapLegislaturePariteMensuelleToPointDTO(row)).toEqual({ date: "2017-06-21", percent: 38.8 });
    });
});
