import { textsIn, unseenNames, unseenQuotes } from "@/app/domains/assistant/wording-check";

const SEEN = textsIn({
    resultats: [
        { auteur: "Dominique Voynet", extrait: "L’énergie est beaucoup plus chère. Elle passera par plus d'électricité, plus de production décarbonée, donc plus de nucléaire." },
        { firstName: "Marine", lastName: "Le Pen" },
        { auteur: "Charles de Courson" },
    ],
});
const FIRST_NAMES = ["Julie", "Dominique", "Marine", "Charles"];

it.each([
    "Selon Dominique Voynet, Marine Le Pen et Charles de Courson [12].",
    "À Hinkley Point et Flamanville, le Rassemblement National.",
])("accepte les personnes nommées dans les textes, et ce qui n'en est pas (%s)", (answer) => expect(unseenNames(answer, SEEN, FIRST_NAMES)).toEqual([]));

it("signale un prénom pris à une autre personne", () => {
    expect(unseenNames("**Julie Voynet** rappelle les retards, puis Julie Voynet conclut.", SEEN, FIRST_NAMES)).toEqual(["Julie Voynet"]);
});

it.each([
    ["exacte, à la ponctuation près", "« plus de production décarbonée donc plus de nucléaire »"],
    ["dont la coupe est annoncée", "« Elle passera par […] plus de production décarbonée »"],
    ["trop courte pour des propos", "les « énergies vertes »"],
])("accepte une citation %s", (_, answer) => expect(unseenQuotes(answer, SEEN)).toEqual([]));

it.each([
    ["accordée autrement", "beaucoup plus chères"],
    ["coupée sans le dire", "Elle passera par plus de production décarbonée"],
])("signale une citation %s", (_, quote) => expect(unseenQuotes(`Elle dit « ${quote} » [3].`, SEEN)).toEqual([quote]));