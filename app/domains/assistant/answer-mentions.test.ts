import { mentionsIn } from "@/app/domains/assistant/answer-mentions";

const DEPUTIES = [
    { id: "PA1", firstName: "Ada", lastName: "Martin", currentGroup: "SOC" },
    { id: "PA2", firstName: "Ada", lastName: "Martin-Roy", currentGroup: null },
    { id: "PA3", firstName: "Bea", lastName: "L'Hôte", currentGroup: "RN" },
];
const GROUPS = [
    { id: "LFI", label: "La France insoumise - NFP", codes: ["LFI-NFP", "LFI-NUPES"], currentCode: "LFI-NFP" },
    { id: "RE", label: "Renaissance", codes: ["RE"], currentCode: "RE" },
    { id: "GDR", label: "Gauche Démocrate et Républicaine", codes: ["GDR"], currentCode: "GDR", aliases: [{ text: "communistes", match: "cue", unless: [] }] },
    { id: "SOC", label: "Socialistes et apparentés", codes: ["SOC"], currentCode: "SOC", aliases: [{ text: "socialistes", match: "any", unless: [] }] },
    { id: "UDR", label: "Union des droites pour la République", codes: ["UDDPLR", "UDR"], currentCode: "UDDPLR" },
    { id: "NI", label: "Non inscrits (groupe technique)", codes: ["NI-16", "NI-17"], currentCode: "NI-17" },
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

it.each([
    ["La gauche démocrate et républicaine", "gauche démocrate et républicaine", "/groupes/GDR"],
    ["Les socialistes ont voté contre", "socialistes", "/groupes/SOC"],
    ["{{groupe UDDPLR}} (UDDPLR)", "UDDPLR", "/groupes/UDDPLR"],
    ["{{groupe LFI-NFP}} (La France insoumise – Nouveau Front populaire)", "La France insoumise – Nouveau Front populaire", "/groupes/LFI-NFP"],
    ["{{groupe NI-16}} (Non inscrits)", "Non inscrits", "/groupes/NI-16"],
    ["Les non inscrits", "non inscrits", "/groupes/NI-17"],
])("relie le nom d'un groupe, quelle que soit sa graphie (%s)", (answer, name, url) => {
    expect(read(answer).names).toContainEqual(expect.objectContaining({ name, url }));
});

it.each(["une renaissance de la filière", "les communistes", "{{groupe SOC}} (en séance)", "{{groupe SOC}} (66 contre sur 66)"])("ne relie pas « %s »", (answer) => {
    expect(read(answer).names).toEqual([]);
});

it("reconnaît le nom d'un groupe sans sa précision", () => {
    expect(read("La France insoumise a voté contre.").names).toEqual([{ name: "La France insoumise", url: "/groupes/LFI-NFP", groupCode: "LFI-NFP" }]);
});
