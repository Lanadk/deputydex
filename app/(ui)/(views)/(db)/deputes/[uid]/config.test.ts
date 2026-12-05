import { DEPUTE_SECTIONS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { ExpandableCardListConfig } from "@/app/(ui)/component-library/template/sections/block-section/expandable-card-list-config.types";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";
import { DeputeDossierAmendementDTO } from "@/app/domains/deputes/dto/depute-dossier-amendement.dto";

const CONTRIBUTION: DeputeDossierContributionDTO = {
    dossierUid: "DLR5L17N50198",
    titre: "Projet de loi de finances pour 2025",
    procedure: "Projet de loi de finances de l'année",
    nbDeposes: 65,
    nbAdoptes: 15,
    nbCosignes: 2375,
    isAuteurTexte: false,
    isCosignataireTexte: false,
    rapporteurs: [{ type: "rapporteur pour avis", etape: "1ère lecture AN" }],
    derniereActivite: "2024-11-12T00:00:00.000Z",
    lienAN: "https://www.assemblee-nationale.fr/dyn/17/dossiers/DLR5L17N50198",
};

const AMENDEMENT: DeputeDossierAmendementDTO = {
    uid: "AMANR5L17PO59048B0324P0D1N000012",
    numero: "I-12",
    division: "Article 3",
    statut: "Adopté",
    isAdopte: true,
    dateDepot: "2024-10-15T00:00:00.000Z",
    exposeSommaire: "Cet amendement vise à…",
    lienAN: "https://www.assemblee-nationale.fr/dyn/17/amendements/AMANR5L17PO59048B0324P0D1N000012",
    texte: { uid: "PRJLANR5L17B0324", libelle: "Projet de loi n° 324 · 1ère lecture AN" },
};

function mockFetchJson(body: unknown) {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => body });
    global.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
}

const section = () => {
    const found = DEPUTE_SECTIONS.find((s) => s.id === "dossiers-legislatifs");
    if (!found) throw new Error("section dossiers-legislatifs absente");
    return found;
};

const listConfig = () => {
    const block = section().blocks.find((b) => b.type === "expandable-card-list");
    if (!block || block.type !== "expandable-card-list") throw new Error("bloc expandable-card-list absent");
    return block.config as ExpandableCardListConfig<DeputeDossierContributionDTO>;
};

const hideCosignaturesOnly = () => {
    const toggle = listConfig().toggles?.find((t) => t.label === "Masquer les co-signatures seules");
    if (!toggle) throw new Error("filtre co-signatures absent");
    return toggle;
};

describe("Fiche député — section Dossiers législatifs", () => {
    it("loads the deputy's dossier contributions for the selected legislature", async () => {
        const fetchMock = mockFetchJson([CONTRIBUTION]);

        const dataMap = await section().gatewayFn!({ uid: "PA842029", legislature: 17 });

        expect(fetchMock).toHaveBeenCalledWith("/api/deputes/PA842029/dossiers/17");
        expect(dataMap[listConfig().id]).toEqual([CONTRIBUTION]);
    });

    it("summarises a dossier card with its procedure, counters and the rapporteur's étape", () => {
        const card = listConfig().toCard(CONTRIBUTION);

        expect(card).toMatchObject({
            title: "Projet de loi de finances pour 2025",
            href: "https://www.assemblee-nationale.fr/dyn/17/dossiers/DLR5L17N50198",
            subtitle: "Projet de loi de finances de l'année",
            badges: ["Rapporteur pour avis · 1ère lecture AN"],
            stats: [
                { label: "déposés", value: 65 },
                { label: "adoptés", value: 15 },
                { label: "co-signés", value: 2375 },
            ],
        });
    });

    it("badges the author of the texte, and a co-signatory of the texte otherwise", () => {
        const auteur = listConfig().toCard({ ...CONTRIBUTION, isAuteurTexte: true, isCosignataireTexte: true, rapporteurs: [] });
        const cosignataire = listConfig().toCard({ ...CONTRIBUTION, isCosignataireTexte: true, rapporteurs: [] });

        expect(auteur.badges).toEqual(["Auteur du texte"]);
        expect(cosignataire.badges).toEqual(["Co-signataire du texte"]);
    });

    it("hides, by default, dossiers where the deputy only co-signed (amendments or the texte)", () => {
        const toggle = hideCosignaturesOnly();
        const cosignOnly = { ...CONTRIBUTION, nbDeposes: 0, rapporteurs: [], isCosignataireTexte: true };

        expect(toggle.defaultChecked).toBe(true);
        expect(toggle.keep(cosignOnly)).toBe(false);
        expect(toggle.keep({ ...cosignOnly, isAuteurTexte: true })).toBe(true);
        expect(toggle.keep({ ...cosignOnly, nbDeposes: 1 })).toBe(true);
        expect(toggle.keep(CONTRIBUTION)).toBe(true);
    });

    it("loads the deputy's amendments on a dossier, grouped by texte", async () => {
        const fetchMock = mockFetchJson([AMENDEMENT]);

        const items = await listConfig().loadItems(CONTRIBUTION, { uid: "PA842029", legislature: 17 });

        expect(fetchMock).toHaveBeenCalledWith("/api/deputes/PA842029/dossiers/17/DLR5L17N50198/amendements");
        expect(items).toEqual([{
            id: "AMANR5L17PO59048B0324P0D1N000012",
            label: "n° I-12",
            group: "Projet de loi n° 324 · 1ère lecture AN",
            context: "Article 3",
            status: "Adopté",
            tone: "success",
            date: "15/10/2024",
            summary: "Cet amendement vise à…",
            href: "https://www.assemblee-nationale.fr/dyn/17/amendements/AMANR5L17PO59048B0324P0D1N000012",
        }]);
    });

    it("counts dossiers in its own words", () => {
        expect(listConfig().countLabel?.(12)).toBe("12 dossier(s)");
    });

    it("still lets the deputy page render when the dossiers cannot be loaded", async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) }) as unknown as typeof fetch;
        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

        const dataMap = await section().gatewayFn!({ uid: "PA842029", legislature: 17 });

        expect(dataMap[listConfig().id]).toEqual([]);
        consoleError.mockRestore();
    });
});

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
    const remuneration = () => DEPUTE_SECTIONS.find((s) => s.id === "remuneration")!;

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

describe("Fiche député — section Comportement au vote", () => {
    const STATS = {
        totalVotes: 10, totalPour: 4, totalContre: 3, totalAbstentions: 1, totalNonVotants: 2, rebelVotesCount: 0,
        tauxFidelite: 90, tauxParticipation: 23.2, scrutinsVotables: 10040, votesExprimes: 2332, votesParDelegation: 20,
    };
    const votes = () => {
        const found = DEPUTE_SECTIONS.find((s) => s.id === "votes-comportement");
        if (!found) throw new Error("section votes-comportement absente");
        return found;
    };

    it("rapporte les votes exprimés aux scrutins où il pouvait voter", async () => {
        mockFetchJson(STATS);

        const dataMap = await votes().gatewayFn!({ uid: "PA267780", legislature: 17 });

        expect(dataMap["kpi-vote-total"]).toEqual({ data: { label: "votes exprimés, sur 10040 scrutins où il pouvait voter", value: 2332 } });
    });

    it("donnée manquante : « — » et pas de « sur null scrutins »", async () => {
        mockFetchJson({ ...STATS, scrutinsVotables: null, votesExprimes: null, votesParDelegation: null });

        const dataMap = await votes().gatewayFn!({ uid: "PA267780", legislature: 17 });

        expect(dataMap["kpi-vote-total"]).toEqual({ data: { label: "votes exprimés", value: "—" } });
    });
});
