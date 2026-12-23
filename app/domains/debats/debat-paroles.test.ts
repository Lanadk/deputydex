import {
    campsDe, compterParolesAvec, filtrerParoles, orateursDe, repartirParCamp, rubriquesDe,
} from "@/app/domains/debats/debat-paroles";
import { estLibelleGenerique, nomOrateur, nomSansCivilite } from "@/app/domains/debats/orateur-nom";
import { estSeanceDeQuestions } from "@/app/domains/debats/seance-de-questions";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

const parole = (id: string, champs: Partial<ParoleDTO>): ParoleDTO => ({
    id, acteurUid: null, orateur: "M. Jean Dupont", photo: null, groupeCode: "SOC", gouvernement: false,
    rubrique: "A", texte: "", ...champs,
});

const PAROLES = [
    parole("1", { texte: "La santé" }),
    parole("2", { orateur: "Mme Anne Martin, ministre", gouvernement: true, groupeCode: null }),
    parole("3", { orateur: "Mme Zoé Blanc (RN)", groupeCode: "RN", rubrique: "B" }),
    parole("4", { rubrique: "B" }),
];

describe("paroles d'un débat", () => {
    it("liste les chapitres, les camps et les orateurs sans doublon", () => {
        expect(rubriquesDe(PAROLES)).toEqual(["A", "B"]);
        expect(campsDe(PAROLES)).toEqual(["SOC", "gouvernement", "RN"]);
        expect(orateursDe(PAROLES)).toEqual(["Anne Martin", "Jean Dupont", "Zoé Blanc"]);
    });

    it("filtre par chapitre, camp et orateur", () => {
        const aucun = { rubrique: null, camp: null, orateur: null };

        expect(filtrerParoles(PAROLES, aucun)).toHaveLength(4);
        expect(filtrerParoles(PAROLES, { ...aucun, rubrique: "B", camp: "SOC" }).map((p) => p.id)).toEqual(["4"]);
        expect(filtrerParoles(PAROLES, { ...aucun, orateur: "Anne Martin" }).map((p) => p.id)).toEqual(["2"]);
    });

    it("compte les prises de parole contenant le mot, sans accents", () => {
        expect(compterParolesAvec(PAROLES, "sante")).toBe(1);
        expect(compterParolesAvec(PAROLES, " ")).toBeNull();
    });

    it("répartit par camp, du plus présent au moins présent, et réunit le reste", () => {
        expect(repartirParCamp(PAROLES, 1)).toEqual({ camps: [{ camp: "SOC", total: 2 }], autres: 2 });
    });
});

describe("noms d'orateurs", () => {
    it("retire civilité, sigle et fonction, sauf d'un libellé générique", () => {
        expect(nomSansCivilite("Mme Zoé Blanc (RN), rapporteure")).toBe("Zoé Blanc, rapporteure");
        expect(nomOrateur("M. Jean Dupont, ministre")).toBe("Jean Dupont");
        expect(nomOrateur("M. le ministre")).toBe("M. le ministre");
        expect(estLibelleGenerique("Mme la ministre")).toBe(true);
        expect(estLibelleGenerique("Mme Anne Martin")).toBe(false);
    });
});

describe("séance de questions", () => {
    it("se reconnaît au début du titre", () => {
        expect(estSeanceDeQuestions("Questions au Gouvernement")).toBe(true);
        expect(estSeanceDeQuestions("questions orales sans débat")).toBe(true);
        expect(estSeanceDeQuestions("Budget")).toBe(false);
        expect(estSeanceDeQuestions(null)).toBe(false);
    });
});
