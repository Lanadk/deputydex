import { compositionMensuelle, euros, retenueSessionCourante } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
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

    it("retenue de la dernière session, provisoire si elle est en cours", () => {
        const session = (enCours: boolean, palier: "aucune" | "tiers") => ({
            sessions: [{ session: "2026-2027", enCours, scrutinsSolennels: 5, nonVotesStatutaires: 0, participations: 3, tauxParticipation: 60, palier, retenue: 0 }],
        }) as unknown as DeputeRemunerationDTO;
        expect(retenueSessionCourante(session(true, "tiers"))).toBe("session 2026-2027 (en cours, provisoire) : 1/3 de l'indemnité de fonction");
        expect(retenueSessionCourante(session(false, "aucune"))).toBe("session 2026-2027 : aucune");
        expect(retenueSessionCourante({ sessions: [] } as unknown as DeputeRemunerationDTO)).toBe("pas de scrutin solennel sur la session");
    });
});
