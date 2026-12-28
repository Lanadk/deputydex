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

it.each([
    ["le reste à 100 %", "Présence : **55,9 %**, soit environ **44,1 %** d'absence (100 moins 55,9)."],
    ["une différence", "Le groupe compte 120 membres, 30 de plus que l'autre (90)."],
    ["une somme", "Avec 120 et 90 membres, ils sont 210."],
    ["une part", "Il en a voté 90 sur 120, soit 75 %."],
])("accepte %s, calculé sur des données du même paragraphe", (_, answer) => expect(unverifiedNumbers(answer, [55.9, 120, 90])).toEqual([]));

it.each([
    ["un calcul faux", "Présence : 55,9 %, soit 45,1 % d'absence.", ["45,1"]],
    ["un calcul dont les données sont ailleurs", "Présence : 55,9 %.\nAbsence : 44,1 %.", ["44,1"]],
    ["un calcul sur un nombre inventé", "Ils sont 312 sur 400, soit 78 %.", ["312", "400", "78"]],
    ["le reste d'un nombre qui n'est pas un pourcentage", "Sur 90 membres, 10,0 % sont absents.", ["10,0"]],
    ["un 100 qui n'est pas celui d'un calcul", "Présence : 55,9 %, et 100 % aux votes.", ["100"]],
])("signale %s", (_, answer, missing) => expect(unverifiedNumbers(answer, [55.9, 120, 90])).toEqual(missing));
