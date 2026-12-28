import { mentionsIn } from "@/app/domains/assistant/answer-mentions";

const DEPUTIES = [
    { id: "PA1", firstName: "Ada", lastName: "Martin", currentGroup: "SOC" },
    { id: "PA2", firstName: "Ada", lastName: "Martin-Roy", currentGroup: null },
    { id: "PA3", firstName: "Bea", lastName: "L'Hôte", currentGroup: "RN" },
];
const GROUPS = [
    { id: "LFI", label: "La France insoumise - NFP", codes: ["LFI-NFP", "LFI-NUPES"], currentCode: "LFI-NFP" },
    { id: "RE", label: "Renaissance", codes: ["RE"], currentCode: "RE" },
];
const read = (answer: string) => mentionsIn(answer, DEPUTIES, GROUPS);

it("reconnaît un député nommé en entier, tel qu'il est écrit", () => {
    expect(read("Selon Ada Martin, Bea\u00a0L’Hôte a voté contre. Mme Martin aussi.").names).toEqual([
        { name: "Ada Martin", url: "/deputes/PA1", groupCode: "SOC" },
        { name: "Bea\u00a0L’Hôte", url: "/deputes/PA3", groupCode: "RN" },
    ]);
});

it("ne prend pas un nom pour le début d'un autre", () => {
    expect(read("Ada Martin-Roy et Ada Martinez").names.map(({ url }) => url)).toEqual(["/deputes/PA2"]);
});

it("mène chaque sigle à une fiche qui existe", () => {
    expect(read("{{groupe LFI}}, LFI-NUPES et RECORD")).toEqual({ names: [], groupPages: { LFI: "/groupes/LFI-NFP", "LFI-NUPES": "/groupes/LFI-NUPES" } });
});

it("reconnaît le nom d'un groupe sans sa précision", () => {
    expect(read("La France insoumise a voté contre.").names).toEqual([{ name: "La France insoumise", url: "/groupes/LFI-NFP", groupCode: "LFI-NFP" }]);
});
