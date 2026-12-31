import { filterOptions } from "@/app/(ui)/(views)/(db)/amendements/amendements-filters";

it("nomme chaque choix avec son nombre d'amendements", () => {
    const { dossiers, groupes, auteurs } = filterOptions({
        dossiers: [{ uid: "D1", titre: "fin de vie", amendements: 1200 }, { uid: "D2", titre: null, amendements: 3 }],
        groupes: [{ code: "SOC", amendements: 2 }, { code: "DR", amendements: 5 }],
        auteurs: [{ uid: "PA1", nom: "Un Ada", amendements: 0 }],
    });
    expect(dossiers.map(({ label }) => label.replace(/\s/g, " "))).toEqual(["Fin de vie (1 200)", "D2 (3)"]);
    expect(groupes.map(({ value }) => value)).toEqual(["DR", "SOC"]);
    expect(auteurs).toEqual([{ value: "PA1", label: "Un Ada (0)" }]);
});
