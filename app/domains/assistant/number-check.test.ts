import { numbersIn, unverifiedNumbers } from "@/app/domains/assistant/number-check";

it("relève les nombres d'un résultat d'outil, sans ceux des identifiants", () => {
    const content = { id: "VTANR5L17V1234", date: "2023-06-05", total: 1250, lignes: [["RN", 58.46]], texte: "Soit 12 000,5 euros." };

    expect(numbersIn(content)).toEqual([2023, 6, 5, 1250, 58.46, 12000.5]);
});

it.each([
    ["Le 5 juin 2023, 1 250 amendements [12]."],
    ["Sa présence est de 58,5 %, soit 58 %."],
    ["Trois raisons, 2 groupes, 17e législature, 1re lecture, A69, {{groupe LFI-2024}}."],
])("accepte « %s »", (answer) => expect(unverifiedNumbers(answer, [2023, 6, 5, 1250, 58.46])).toEqual([]));

it("signale une seule fois un nombre absent des données", () => {
    expect(unverifiedNumbers("Ils sont 312, puis 312, avec 61,4 % et 1 251 voix.", [31, 1250, 61.2])).toEqual(["312", "61,4", "1 251"]);
});
