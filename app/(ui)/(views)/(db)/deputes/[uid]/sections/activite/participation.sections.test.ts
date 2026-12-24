import { DEPUTE_PARTICIPATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/participation.sections";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import type { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";

const courbe = (...points: [string, number][]): RawStatData => ({ shape: "timeseries", points: points.map(([label, value]) => ({ label, value })) });
const serie = (name: string, ...items: [string, number][]) => ({ name, items: items.map(([label, value]) => ({ label, value })) });

const STATS: Record<string, RawStatData> = {
    "acteurs.presence-composantes": { shape: "multi-series", series: [serie("17ᵉ législature", ["5 · Participation aux scrutins", 30])] },
    "acteurs.presence-scrutins-volumes": {
        shape: "multi-series",
        series: [serie("17ᵉ législature", ["1 · Scrutins publics", 100], ["2 · Votes en personne", 30], ["3 · Votes par délégation", 4])],
    },
    "acteurs.presence-scrutins-evolution": courbe(["2025-01", 25]),
    "acteurs.presence-scrutins-votes-mensuels": { shape: "multi-series", series: [serie("Votes en personne", ["2025-01", 5])] },
    "acteurs.presence-moyenne-scrutins-evolution": courbe(["2024-12", 10], ["2025-01", 20]),
    "groupes.presence-scrutins-evolution": courbe(["2025-01", 22]),
};

describe("Fiche député — section Participation aux scrutins", () => {
    const charger = () => DEPUTE_PARTICIPATION_SECTION.gatewayFn!({ uid: "PA1", legislature: 17 });

    beforeEach(() => {
        jest.spyOn(statisticsGateway, "fetchStat").mockImplementation(async (domain, stat) => STATS[`${domain}.${stat}`]!);
        jest.spyOn(deputesGateway, "getDeputeIdentity").mockResolvedValue({ groupeCode: "EPR" } as never);
    });
    afterEach(() => jest.restoreAllMocks());

    it("chiffres de la législature", async () => {
        const data = await charger();

        expect(data["kpi-participation-taux"]).toMatchObject({ data: { value: "30%" } });
        expect(data["kpi-participation-personnels"]).toMatchObject({ data: { value: 30 } });
        expect(data["kpi-participation-delegation"]).toMatchObject({ data: { value: 4 } });
        expect(data["kpi-participation-scrutins"]).toMatchObject({ data: { value: 100 } });
    });

    it("courbe : député, groupe et Assemblée sur les seuls mois du député", async () => {
        const data = await charger();

        expect(data["chart-participation-evolution"]).toEqual({
            series: [
                { dataKey: "s0", label: "Ce député" },
                { dataKey: "s1", label: "Groupe EPR" },
                { dataKey: "s2", label: "Assemblée" },
            ],
            data: [{ label: "2025-01", s0: 25, s1: 22, s2: 20 }],
        });
    });

    it("sans groupe connu et stats en échec : la section s'affiche quand même", async () => {
        jest.spyOn(deputesGateway, "getDeputeIdentity").mockRejectedValue(new Error("x"));
        jest.spyOn(statisticsGateway, "fetchStat").mockRejectedValue(new Error("x"));

        const data = await charger();

        expect(data["kpi-participation-taux"]).toMatchObject({ data: { value: "—" } });
        expect(data["kpi-participation-scrutins"]).toMatchObject({ data: { value: "—" } });
        expect(data["chart-participation-evolution"]).toEqual({ series: [], data: [] });
    });
});
