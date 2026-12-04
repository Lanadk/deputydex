import {
    assignerDeputes,
    bornesTranches,
    COULEUR_HORS_INDICATEUR,
    COULEUR_SANS_DONNEE,
    COULEURS_TRANCHES,
    habillerSieges,
    INDICATEURS_HEMICYCLE,
    IndicateursDepute,
    majoriteAbsolue,
    quartiles,
    seuilsEcart,
    themeDe,
    THEMES_HEMICYCLE,
    trancheDe,
} from "@/app/(ui)/components/hemicycle/hemicycle-indicateurs";
import { computeHemicycleSeats } from "@/app/(ui)/components/hemicycle/hemicycle-seats";
import { HemicycleGroupe, HemicyclePerchoir } from "@/app/(ui)/_shared/adapter/hemicycle.adapter";
import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";
import { DeputeIndicateursDTO } from "@/app/domains/presence/dto/depute-indicateurs.dto";
import { DeputeRemunerationLigneDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

const carte = (uid: string, nom: string, groupe: string): DeputesCardDTO => ({
    deputeUID: uid, deputeFullName: nom, deputeGroupeCode: groupe, deputeImage: "", deputeRole: null,
});
const groupe = (code: string, membres: DeputesCardDTO[]): HemicycleGroupe => ({
    code, shortLabel: code, label: code, count: membres.length, membres,
    presidence: null, presidentFullName: null, president: null, presidentRole: null,
});
const indic = (uid: string, tauxPresence: number | null, joursAttendus: number | null = 100): DeputeIndicateursDTO => ({
    uid, joursAttendus, tauxPresence, tauxPresenceSeance: null, tauxPresenceCommission: null, tauxParticipationScrutins: null,
});
const PRESENCE = INDICATEURS_HEMICYCLE.find((i) => i.id === "presence-total")!;

const A = carte("PA_A", "Alice", "G1");
const B = carte("PA_B", "Bruno", "G1");
const C = carte("PA_C", "Chloé", "G2");
const D = carte("PA_D", "David", "G2");
const GROUPES = [groupe("G1", [B, A]), groupe("G2", [D, C])];

describe("quartiles / trancheDe", () => {
    it("interpole comme percentile_cont", () => {
        expect(quartiles([10, 20, 30, 40, 50])).toEqual({ q1: 20, mediane: 30, q3: 40 });
        expect(quartiles([1, 2, 3, 4])).toEqual({ q1: 1.75, mediane: 2.5, q3: 3.25 });
        expect(quartiles([])).toBeNull();
    });

    it("range une valeur dans sa tranche (bornes basses incluses)", () => {
        const q = { q1: 20, mediane: 30, q3: 40 };
        expect([45, 40, 35, 30, 25, 20, 5].map((v) => trancheDe(v, q))).toEqual([3, 3, 2, 2, 1, 1, 0]);
    });

    it("libelle les bornes de chaque tranche", () => {
        expect(bornesTranches({ q1: 47.2, mediane: 57, q3: 65.5 })).toEqual({
            3: "≥ 65,5 %", 2: "57,0 % – 65,5 %", 1: "47,2 % – 57,0 %", 0: "< 47,2 %",
        });
    });
});

describe("assignerDeputes", () => {
    const seats = computeHemicycleSeats(GROUPES);
    const nomsParSiege = (m: Map<number, DeputesCardDTO>) => seats.map((s) => m.get(s.index)?.deputeFullName);

    it("sans indicateur : un député par siège, par nom dans chaque groupe", () => {
        expect(nomsParSiege(assignerDeputes(seats, GROUPES, null))).toEqual(["Alice", "Bruno", "Chloé", "David"]);
    });

    it("avec indicateur : valeur décroissante, sans valeur en dernier", () => {
        const valeurs: Record<string, number | null> = { PA_A: 40, PA_B: 70, PA_C: null, PA_D: 10 };
        expect(nomsParSiege(assignerDeputes(seats, GROUPES, null, (uid) => valeurs[uid] ?? null))).toEqual(["Bruno", "Alice", "David", "Chloé"]);
    });

    it("la présidence siège au perchoir, retirée des rangées de son groupe", () => {
        const perchoir: HemicyclePerchoir = {
            presidence: { uid: "PA_C", nom: "Chloé", depuis: "2024-07-18", jusqua: null },
            carte: C,
            groupeCode: "G2",
        };
        const avecPerchoir = computeHemicycleSeats(GROUPES, { groupeCode: "G2" });
        const m = assignerDeputes(avecPerchoir, GROUPES, perchoir);

        expect(m.get(avecPerchoir.find((s) => s.perchoir)!.index)).toBe(C);
        expect(avecPerchoir.filter((s) => !s.perchoir).map((s) => m.get(s.index)?.deputeFullName)).toEqual(["Alice", "Bruno", "David"]);
    });
});

describe("habillerSieges", () => {
    const assignation = new Map([[0, A], [1, B], [2, C], [3, D]]);

    it("sans indicateur : nom et sigle, couleur du groupe", () => {
        const { habillage, echelle } = habillerSieges(assignation, GROUPES, null, null);
        expect(habillage.get(0)).toEqual({ title: "Alice · G1" });
        expect(echelle).toBeNull();
    });

    it("avec indicateur : couleur de quartile, sans donnée en gris, peu de jours signalé", () => {
        const indicateurs = new Map([indic("PA_A", 80), indic("PA_B", 50, 12), indic("PA_C", 20), indic("PA_D", null)].map((i) => [i.uid, i]));
        const { habillage, echelle } = habillerSieges(assignation, GROUPES, PRESENCE, indicateurs);

        expect(echelle).toEqual({ quartiles: { q1: 35, mediane: 50, q3: 65 }, comptes: { 3: 1, 2: 1, 1: 0, 0: 1 }, sansDonnee: 1, peuFiables: 1 });
        expect(habillage.get(0)).toEqual({ background: COULEURS_TRANCHES[3], title: "Alice · G1\nTaux de présence : 80,0 % (sur 100 jours attendus)", peuFiable: false });
        expect(habillage.get(1)?.peuFiable).toBe(true);
        expect(habillage.get(3)).toEqual({ background: COULEUR_SANS_DONNEE, title: "David · G2\nTaux de présence : pas de donnée" });
    });

    it("présidence de l'Assemblée : hors indicateur (siège neutre), hors quartiles et légende", () => {
        const indicateurs = new Map([indic("PA_A", 80), indic("PA_B", 50), indic("PA_C", 5), indic("PA_D", 20)].map((i) => [i.uid, i]));
        const { habillage, echelle } = habillerSieges(assignation, GROUPES, PRESENCE, indicateurs, "PA_C");

        expect(habillage.get(2)).toEqual({ background: COULEUR_HORS_INDICATEUR, title: "Chloé · G2" });
        expect(echelle?.quartiles).toEqual(quartiles([80, 50, 20]));
        expect(echelle?.comptes).toEqual({ 3: 1, 2: 1, 1: 0, 0: 1 });
        expect(echelle?.sansDonnee).toBe(0);
    });
});

describe("thèmes", () => {
    it("Présence regroupe total, séance, commission et scrutins", () => {
        expect(themeDe("presence-seance").label).toBe("Présence");
        expect(themeDe("presence-seance").indicateurs.map((i) => i.label)).toEqual(["Total", "Séance", "Commission", "Scrutins"]);
        expect(themeDe("inconnu")).toBe(THEMES_HEMICYCLE[0]);
    });

    it("Rémunération : sa propre source de données", () => {
        expect(themeDe("remuneration-brut-moyen")).toEqual(expect.objectContaining({ label: "Rémunération", source: "remuneration" }));
    });
});

describe("rémunération sur l'hémicycle", () => {
    const REMUNERATION = INDICATEURS_HEMICYCLE.find((i) => i.id === "remuneration-brut-moyen")!;
    const ligne = (uid: string, brutMensuelMoyen: number, ecartMensuelMoyen: number, extra: Partial<DeputeRemunerationLigneDTO> = {}): IndicateursDepute => ({
        remuneration: {
            uid, nom: uid, groupeCode: "G", brutMensuelMoyen, brutMensuel: brutMensuelMoyen, retenuesTotal: 0,
            indemnitesSpecialesMensuelles: 0, ecartMensuelMoyen, fonctions: [], enMandat: true, ...extra,
        },
    });

    it("seuils autour de l'indemnité : au-dessus, égale, retenue sous / au-delà de la médiane des retenues", () => {
        const q = seuilsEcart([0, 0, 5300, -100, -500, -900]);
        expect(q).toEqual({ q1: -500, mediane: -0.005, q3: 0.005 });
        expect([5300, 0, -100, -500, -900].map((v) => trancheDe(v, q!))).toEqual([3, 2, 1, 1, 0]);
        expect(seuilsEcart([0, 0])).toEqual({ q1: -0.01, mediane: -0.005, q3: 0.005 });
    });

    it("la présidence est colorée comme les autres (la mieux payée), brut et fonction dans l'info-bulle", () => {
        const assignation = new Map([[0, A], [1, B], [2, C], [3, D]]);
        const indicateurs = new Map([
            ["PA_A", ligne("PA_A", 7637.39, 0)],
            ["PA_B", ligne("PA_B", 7128.23, -509.16, { retenuesTotal: 1018.32 })],
            ["PA_C", ligne("PA_C", 15335.89, 7698.5, { fonctions: ["Président de l'Assemblée nationale"] })],
            ["PA_D", ligne("PA_D", 6619.07, -1018.32, { retenuesTotal: 2036.64 })],
        ]);

        const { habillage, echelle } = habillerSieges(assignation, GROUPES, REMUNERATION, indicateurs, "PA_C");

        expect(habillage.get(2)).toEqual({
            background: COULEURS_TRANCHES[3],
            title: "Chloé · G2\nBrut mensuel moyen estimé : 15 336 € · Président de l'Assemblée nationale",
            peuFiable: false,
        });
        expect(habillage.get(0)?.background).toBe(COULEURS_TRANCHES[2]);
        expect(habillage.get(1)?.title).toBe("Bruno · G1\nBrut mensuel moyen estimé : 7 128 € · retenues : 1 018 €");
        expect(echelle?.comptes).toEqual({ 3: 1, 2: 1, 1: 1, 0: 1 });
    });
});

describe("majoriteAbsolue", () => {
    it("moitié des sièges pourvus, plus un", () => {
        expect(majoriteAbsolue(577)).toBe(289);
        expect(majoriteAbsolue(576)).toBe(289);
        expect(majoriteAbsolue(3)).toBe(2);
    });
});
