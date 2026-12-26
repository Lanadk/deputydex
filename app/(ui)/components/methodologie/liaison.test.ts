import { cleDuBloc, liaisonDe, requeteDuSujet } from "@/app/(ui)/components/methodologie/liaison";

describe("liaison entre le site et les méthodologies", () => {
    it("distingue un même bloc selon la page qui l'affiche", () => {
        expect(cleDuBloc("/deputes/PA1", "kpi-presence-taux")).toBe("depute:kpi-presence-taux");
        expect(cleDuBloc("/statistics/chiffres-cles/presence-deputes", "kpi-presence-taux")).toBe("stats:kpi-presence-taux");
        expect(cleDuBloc("/methodologie/graphiques/presence-par-mois", "kpi-presence-taux")).toBeNull();
    });

    it("transmet à la méthode qui le lecteur consultait", () => {
        expect(requeteDuSujet("/deputes/PA1")).toBe("?depute=PA1");
        expect(requeteDuSujet("/groupes/RN")).toBe("?groupe=RN");
        expect(requeteDuSujet("/statistics/avance")).toBe("");
    });

    it("mène à la page écrite, depuis tous les endroits qui affichent le calcul", () => {
        expect(liaisonDe("groupe:chart-evolution-cohesion-legislature")).toEqual({ id: "cohesion-par-mois", ecrite: true });
    });

    it("mène à la page annoncée tant que le calcul n'est pas écrit", () => {
        expect(liaisonDe("depute:kpi-amendements-deposes")).toEqual({ id: "un-depute-amendements-deposes", ecrite: false });
    });
});
