import {
    alerteRetenuesNonAppliquees,
    avertissementRemuneration,
    compositionMensuelle,
    euros,
    explicationRetenues,
    retenueSessionCourante,
    sessionExemple,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { DeputeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

const MENSUEL = { indemniteBase: 5931.95, indemniteResidence: 177.96, indemniteFonction: 1527.48, indemniteParlementaire: 7637.39, indemnitesSpeciales: 0, retenue: 0, brut: 7637.39 };

describe("rémunération — mise en forme", () => {
    it("euros arrondis ou au centime", () => {
        expect(euros(7637.39)).toBe("7 637 €");
        expect(euros(7637.39, { centimes: true })).toBe("7 637,39 €");
    });

    it("composition du brut : fonctions et retenue seulement quand il y en a", () => {
        expect(compositionMensuelle(MENSUEL).items.map((i) => i.label)).toEqual(["Indemnité de base", "Indemnité de résidence", "Indemnité de fonction"]);
        const avec = compositionMensuelle({ ...MENSUEL, indemnitesSpeciales: 5300.36, retenue: 509.16, brut: 12428.59 });
        expect(avec.items.map((i) => i.displayValue)).toEqual(["5 931,95 €", "177,96 €", "1 527,48 €", "5 300,36 €", "− 509,16 €"]);
        expect(avec.footer).toBe("12 428,59 € brut par mois");
    });

    it("explication des retenues : seuils, montants s'ils sont connus, exemple chiffré", () => {
        const [, liste, exemple] = explicationRetenues({ exemple: { session: "2025-2026", votes: 42 }, indemniteFonction: 1527.48 });
        expect(liste).toEqual({
            type: "list",
            items: [
                "66,7 % des votes solennels ou plus (2/3) : aucune retenue.",
                "Moins de 2/3 : retenue d'un tiers de l'indemnité de fonction, soit 509,16 € par mois.",
                "Moins de la moitié (50 %) : retenue de deux tiers, soit 1 018,32 € par mois.",
                expect.stringMatching(/^Compte comme une participation/),
            ],
        });
        expect(exemple).toEqual({
            type: "highlight",
            content: expect.stringMatching(/^Exemple, session 2025-2026 \(42 votes solennels\) : 28 votes ou plus, pas de retenue ; de 21 à 27, retenue d'un tiers ; 20 ou moins, retenue de deux tiers\./),
        });
        // Sans montant ni exemple (Chiffres clés sans session) : seuils en fractions seulement.
        const sansMontant = explicationRetenues();
        expect(sansMontant).toHaveLength(2);
        expect((sansMontant[1] as { items: string[] }).items[1]).toBe("Moins de 2/3 : retenue d'un tiers de l'indemnité de fonction.");
    });

    it("session d'exemple : la dernière terminée avec des votes, sinon celle en cours", () => {
        const s = (session: string, enCours: boolean, votes: number) => ({ session, enCours, votes });
        expect(sessionExemple([s("2024-2025", false, 30), s("2025-2026", false, 42), s("2026-2027", true, 5)], (x) => x.votes)).toEqual({ session: "2025-2026", votes: 42 });
        expect(sessionExemple([s("2026-2027", true, 5)], (x) => x.votes)).toEqual({ session: "2026-2027", votes: 5 });
        expect(sessionExemple([s("2023-2024", false, 0)], (x) => x.votes)).toBeUndefined();
    });

    it("retenue de la dernière session, provisoire si elle est en cours", () => {
        const session = (enCours: boolean, palier: "aucune" | "tiers") => ({
            sessions: [{ session: "2026-2027", enCours, scrutinsSolennels: 5, nonVotesStatutaires: 0, participations: 3, tauxParticipation: 60, palier, retenue: 0 }],
        }) as unknown as DeputeRemunerationDTO;
        expect(retenueSessionCourante(session(true, "tiers"))).toBe("session 2026-2027 (en cours, provisoire) : 1/3 de l'indemnité de fonction");
        expect(retenueSessionCourante(session(false, "aucune"))).toBe("session 2026-2027 : aucune");
        expect(retenueSessionCourante({ sessions: [] } as unknown as DeputeRemunerationDTO)).toBe("pas de scrutin solennel sur la session");
    });
});

describe("alerte sur les retenues de l'été 2017", () => {
    it("ne concerne que la 15e législature", () => {
        expect(alerteRetenuesNonAppliquees(15)).not.toHaveLength(0);
        expect(alerteRetenuesNonAppliquees(17)).toEqual([]);
        expect(avertissementRemuneration(17)).toHaveLength(1);
    });
});
