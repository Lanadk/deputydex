import { deputesDuGroupe } from "@/app/domains/deputes/depute-groupe";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";

const depute = (uid: string, prenom: string, nom: string, groupeCode: string | null): DeputeListItemDTO => ({
    uid, prenom, nom, groupeCode, groupeLabel: groupeCode, photoPath: null,
});

describe("deputesDuGroupe", () => {
    const liste = [
        depute("2", "Zoé", "Martin", "RN"),
        depute("1", "Anne", "Martin", "RN"),
        depute("3", "Luc", "Durand", "SOC"),
        depute("4", "Éric", "Bernard", "RN"),
        depute("5", "Sans", "Groupe", null),
    ];

    it("ne garde que les députés du groupe", () => {
        expect(deputesDuGroupe(liste, "RN").map((d) => d.uid)).toEqual(["4", "1", "2"]);
    });

    it("trie par nom puis par prénom, accents compris", () => {
        expect(deputesDuGroupe(liste, "RN").map((d) => d.nom)).toEqual(["Bernard", "Martin", "Martin"]);
        expect(deputesDuGroupe(liste, "RN").map((d) => d.prenom)).toEqual(["Éric", "Anne", "Zoé"]);
    });

    it("renvoie une liste vide pour un groupe inconnu, sans modifier la liste d'origine", () => {
        const copie = [...liste];
        expect(deputesDuGroupe(liste, "INCONNU")).toEqual([]);
        expect(liste).toEqual(copie);
    });
});
