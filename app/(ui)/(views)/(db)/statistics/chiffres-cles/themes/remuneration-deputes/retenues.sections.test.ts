jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import { sessionsChart } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/retenues.sections";
import { AssembleeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

const ASSEMBLEE: AssembleeRemunerationDTO = {
    legislature: 17, nbDeputes: 655, brutTotal: 127949502.91, indemnitesSpecialesTotal: 1374486.84, retenuesTotal: 247714.97,
    brutMensuelMoyen: 7705.24, retenueMensuelleMoyenne: 14.92, brutMensuelMin: 6965.16, brutMensuelMedian: 7637.39, brutMensuelMax: 15249.68,
    nbDeputesAvecRetenue: 130, nbDeputesAvecFonction: 52, repartitionSeuil: [],
    sessions: [{ session: "2026-2027", enCours: true, scrutinsSolennels: 5, nbDeputes: 575, nbDeputesRetenueTiers: 111, nbDeputesRetenueDeuxTiers: 6, tauxParticipationMoyen: 81.3, retenuesTotal: 126496.21 }],
};

describe("Chiffres clés — rémunération des député·es", () => {
    it("sessions : retenues d'un tiers et de deux tiers empilées, session en cours signalée", () => {
        expect(sessionsChart(ASSEMBLEE.sessions).data).toEqual([{ label: "2026-2027 (en cours)", tiers: 111, deuxTiers: 6 }]);
    });
});
