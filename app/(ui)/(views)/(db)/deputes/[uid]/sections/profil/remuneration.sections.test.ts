import { DEPUTE_REMUNERATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/profil/remuneration.sections";

describe("Fiche député — section Rémunération estimée", () => {
    const REMUNERATION = {
        legislature: 17, enMandat: true, premierJour: "2024-07-01", dernierJour: "2026-12-01", moisMandat: 29.03,
        mensuel: { indemniteBase: 5931.95, indemniteResidence: 177.96, indemniteFonction: 1527.48, indemniteParlementaire: 7637.39, indemnitesSpeciales: 5300.36, retenue: 509.16, brut: 12428.59 },
        brutAnnuel: 149143.08, brutMensuelMoyen: 12500, brutAnnuelMoyen: 150000,
        cumul: { indemniteParlementaire: 221730.63, indemnitesSpeciales: 150000, retenues: 1018.32, brut: 370712.31 },
        fonctionsActuelles: ["Questeur"], fonctionsExercees: ["Questeur"], sessionsAvecRetenue: 1,
        mois: [{ mois: "2024-07", joursMandat: 31, joursMois: 31, indemnitesSpeciales: 0, retenue: 0, brut: 7637.39 }],
        sessions: [
            { session: "2023-2024", enCours: false, scrutinsSolennels: 0, nonVotesStatutaires: 0, participations: 0, tauxParticipation: null, palier: "aucune", retenue: 0 },
            { session: "2026-2027", enCours: true, scrutinsSolennels: 5, nonVotesStatutaires: 0, participations: 3, tauxParticipation: 60, palier: "tiers", retenue: 1018.32 },
        ],
    };
    const remuneration = () => DEPUTE_REMUNERATION_SECTION;

    it("met en forme brut mensuel et annuel, fonction, retenue provisoire et sessions avec scrutins", async () => {
        global.fetch = jest.fn(async (url: string) => {
            if (url === "/api/deputes/PA1/remuneration/17") return { ok: true, json: async () => REMUNERATION };
            if (url === "/api/groupes/remuneration/17") return { ok: true, json: async () => [{ groupeCode: "EPR", brutMensuelMoyen: 7811.18 }] };
            if (url === "/api/legislatures/17/remuneration") return { ok: true, json: async () => ({ brutMensuelMoyen: 7705.24 }) };
            if (url === "/api/deputes/PA1/identity/17") return { ok: true, json: async () => ({ groupeCode: "EPR" }) };
            return { ok: false, json: async () => ({}) };
        }) as unknown as typeof fetch;

        const data = (await remuneration().gatewayFn!({ uid: "PA1", legislature: 17 })) as unknown as Record<string, { data: unknown }>;

        expect(data["kpi-remuneration-mensuel"]?.data).toEqual({ label: "brut par mois, aujourd'hui", value: "12 428,59 €" });
        expect((data["kpi-remuneration-annuel"]?.data as { value: string }).value).toBe("149 143 €");
        expect(data["kpi-remuneration-fonctions"]?.data).toEqual({ label: "indemnité de fonction spéciale · Questeur", value: "5 300 €" });
        expect(data["kpi-remuneration-retenue"]?.data).toEqual({
            label: "retenue par mois · session 2026-2027 (en cours, provisoire) : 1/3 de l'indemnité de fonction",
            value: "− 509 €",
        });
        expect(data["kpi-remuneration-sessions"]?.data).toMatchObject({ value: "1 sur 1" });
        expect(data["chart-remuneration-comparaison"]?.data).toEqual([
            { label: "Ce député", value: 12500 },
            { label: "Groupe EPR", value: 7811.18 },
            { label: "Assemblée", value: 7705.24 },
        ]);
        expect((data["depute-remuneration-sessions-table"] as unknown as { session: string }[]).map((s) => s.session)).toEqual(["2026-2027"]);
    });
});
