jest.mock("@/app/(ui)/gateways/statistics/statistics.gateway", () => ({
    statisticsGateway: { fetchStat: jest.fn() },
}));
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({
    groupesGateways: { getGroupeVotesBilan: jest.fn() },
}));

import { GROUPE_ONGLETS, GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { groupesGateways } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { ParagraphItem } from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";

const fetchStat = statisticsGateway.fetchStat as jest.Mock;
const getGroupeVotesBilan = groupesGateways.getGroupeVotesBilan as jest.Mock;

const STATS: Record<string, unknown> = {
    "groupes/presence": { shape: "distribution", items: [{ label: "LFI-NFP", value: 62.3 }, { label: "RN", value: 58.7 }, { label: "EPR", value: 55.5 }] },
    "groupes/presence-composantes": {
        shape: "multi-series",
        series: [
            { name: "1 · En séance", items: [{ label: "RN", value: 55.1 }] },
            { name: "2 · En commission", items: [{ label: "RN", value: 40.2 }] },
            { name: "4 · Participation aux scrutins", items: [{ label: "RN", value: 21 }] },
        ],
    },
    "groupes/presence-evolution": { shape: "timeseries", points: [{ label: "2024-09", value: 63.1 }] },
    "groupes/presence-annee-parlementaire": {
        shape: "multi-series",
        series: [{ name: "EPR", items: [{ label: "2024-2025", value: 6 }] }, { name: "RN", items: [{ label: "2024-2025", value: 7.4 }] }],
    },
    "acteurs/presence-moyenne": {
        shape: "multi-series",
        series: [{ name: "17ᵉ législature", items: [{ label: "0 · Présence (tous jours attendus)", value: 57 }, { label: "1 · En séance", value: 50.2 }] }],
    },
};

const section = () => {
    const found = GROUPES_SECTIONS.find((s) => s.id === "presence");
    if (!found) throw new Error("section presence absente");
    return found;
};

describe("Fiche groupe — onglets", () => {
    it("un onglet par thème, ses sections dans l'ordre", () => {
        expect(GROUPE_ONGLETS.map((o) => [o.id, o.sections.map((s) => s.id)])).toEqual([
            ["score", ["groupe-arene"]],
            ["composition", ["groupe-composition", "groupe-members"]],
            ["activite", ["groupe-activity", "presence"]],
            ["votes", ["votes-cohesion", "votes-bilan", "comportement-politique"]],
        ]);
    });

    it("toutes les sections, à plat, chacune une seule fois", () => {
        const ids = GROUPES_SECTIONS.map((s) => s.id);
        expect(ids).toHaveLength(8);
        expect(new Set(ids).size).toBe(ids.length);
    });
});

describe("Fiche groupe — onglet Score", () => {
    it("carte au ton « centre » (bleu clair), en aperçu flouté, score et badges du groupe", async () => {
        const arene = GROUPES_SECTIONS.find((s) => s.id === "groupe-arene")!;
        const data = (await arene.gatewayFn!({ code: "RN", legislature: 17 })) as unknown as Record<string, { data: Record<string, any> }>;
        const carte = data["card-arene-groupe"]!.data;

        expect(carte.tone).toBe("centre");
        expect(carte.comingSoon).toEqual({ blur: 3 });
        expect(carte.score).toEqual(expect.objectContaining({ score: 65, verdict: "Actif", badge: "Aperçu" }));
        expect(carte.score.caption).toBe("Mieux que 55 % des groupes de la législature");
        expect(carte.badges.length).toBeGreaterThan(0);
    });
});

describe("Fiche groupe — section Bilan des votes", () => {
    it("affiche les nombres par position, les scrutins participés et la part des absences", async () => {
        getGroupeVotesBilan.mockResolvedValue({
            groupeCode: "SOC", groupeLabel: "Socialistes", nbScrutins: 10040, nbScrutinsParticipes: 9958,
            pour: 600, contre: 300, abstention: 100, nonVotant: 0, absent: 1000,
        });
        const bilan = GROUPES_SECTIONS.find((s) => s.id === "votes-bilan")!;

        const data = (await bilan.gatewayFn!({ code: "SOC", legislature: 17 })) as unknown as Record<string, { data: unknown }>;

        expect(getGroupeVotesBilan).toHaveBeenCalledWith("SOC", 17);
        expect(data["kpi-bilan-scrutins-participes"]!.data).toEqual({ label: "scrutins participés", value: "9 958 sur 10 040" });
        expect(data["kpi-bilan-exprimes"]!.data).toEqual({ label: "votes exprimés", value: "1 000" });
        expect(data["kpi-bilan-absent"]!.data).toEqual({ label: "absences · 50 % des positions", value: "1 000" });
        expect(data["kpi-bilan-total"]!.data).toEqual({ label: "positions au total", value: "2 000" });
        expect(data["chart-bilan-votes-groupe"]!.data).toEqual([
            { label: "Pour", value: 600 },
            { label: "Contre", value: 300 },
            { label: "Abstention", value: 100 },
            { label: "Non-votant", value: 0 },
            { label: "Absent", value: 1000 },
        ]);
    });
});

describe("Fiche groupe — section Présence", () => {
    beforeEach(() => {
        fetchStat.mockReset();
        fetchStat.mockImplementation(async (domain: string, statId: string) => STATS[`${domain}/${statId}`]);
    });

    it("lit les stats de présence de la législature et les met en forme pour le groupe", async () => {
        const data = (await section().gatewayFn!({ code: "RN", legislature: 17 })) as unknown as Record<string, { data?: unknown }>;

        expect(fetchStat).toHaveBeenCalledWith("groupes", "presence-evolution", { entityId: "RN", filters: { legislature: 17 } });
        expect(data["kpi-presence-taux"]!.data).toEqual({ label: "taux de présence · 2ᵉ groupe sur 3", value: "58.7%" });
        expect(data["kpi-presence-seance"]!.data).toEqual({ label: "présence en séance", value: "55.1%" });
        expect(data["kpi-presence-scrutins"]!.data).toEqual({ label: "participation aux scrutins", value: "21%" });
        expect(data["chart-presence-comparaison"]).toEqual(expect.objectContaining({
            series: [{ dataKey: "s0", label: "Groupe RN" }, { dataKey: "s1", label: "Assemblée" }],
        }));
        expect(data["chart-presence-evolution"]!.data).toEqual([{ label: "2024-09", value: 63.1 }]);
        expect(data["chart-presence-annee-parlementaire"]!.data).toEqual([{ label: "2024-2025", value: 7.4 }]);
    });

    it("une stat en échec laisse les autres s'afficher", async () => {
        fetchStat.mockImplementation(async (domain: string, statId: string) => {
            if (statId === "presence-composantes") throw new Error("500");
            return STATS[`${domain}/${statId}`];
        });

        const data = (await section().gatewayFn!({ code: "RN", legislature: 17 })) as unknown as Record<string, { data?: unknown }>;

        expect(data["kpi-presence-taux"]!.data).toEqual({ label: "taux de présence · 2ᵉ groupe sur 3", value: "58.7%" });
        expect(data["kpi-presence-seance"]!.data).toEqual({ label: "présence en séance", value: "—" });
    });

    it("non-inscrits : pas de classement, avertissement dédié", async () => {
        const data = (await section().gatewayFn!({ code: "NI-17", legislature: 17 })) as unknown as Record<string, { data?: unknown }>;
        expect(data["kpi-presence-taux"]!.data).toEqual({ label: "taux de présence", value: "—" });

        const bloc = section().blocks.find((b) => b.type === "paragraph");
        if (!bloc || bloc.type !== "paragraph" || !("render" in bloc) || !bloc.render) throw new Error("bloc avertissement absent");
        const [callout] = bloc.render(data["presence-avertissement"] as Parameters<typeof bloc.render>[0]) as ParagraphItem[];
        expect(callout).toEqual(expect.objectContaining({
            type: "callout",
            paragraphs: expect.arrayContaining([expect.stringMatching(/^Les non-inscrits ne forment pas un groupe politique/)]),
        }));
    });
});
