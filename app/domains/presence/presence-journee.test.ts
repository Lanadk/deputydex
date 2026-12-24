import { classerJournee, type JourneeDepute } from "@/app/domains/presence/presence-journee";

const VIDE: JourneeDepute = {
    seanceAvecScrutin: false,
    convoqueEnCommission: false,
    votePersonnel: false,
    voteParDelegation: false,
    parole: false,
    presentEnCommission: false,
};

describe("classerJournee", () => {
    it.each<[string, Partial<JourneeDepute>, string]>([
        ["vote personnel un jour de scrutin", { seanceAvecScrutin: true, votePersonnel: true }, "presente"],
        ["vote par délégation seulement", { seanceAvecScrutin: true, voteParDelegation: true }, "absente"],
        ["prise de parole un jour de scrutin", { seanceAvecScrutin: true, parole: true }, "presente"],
        ["convoqué et présent en commission", { convoqueEnCommission: true, presentEnCommission: true }, "presente"],
        ["convoqué sans trace", { convoqueEnCommission: true }, "absente"],
        ["parole un jour sans scrutin ni convocation", { parole: true }, "hors-taux-presente"],
        ["ni attendu ni vu", {}, "hors-taux"],
    ])("%s", (_cas, journee, verdict) => {
        expect(classerJournee({ ...VIDE, ...journee })).toBe(verdict);
    });
});
