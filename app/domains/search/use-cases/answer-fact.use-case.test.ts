/** @jest-environment node */
import type { DeputyEntity, GroupEntity } from "@/app/domains/search/entities/lexicon.entity";
import { answerFactUseCase } from "@/app/domains/search/use-cases/answer-fact.use-case";

const deputy = {
    firstName: "Marine",
    lastName: "Le Pen",
    gender: "F",
    birthDate: "1968-08-05",
    currentGroup: "RN",
    departments: ["Pas-de-Calais"],
    jobs: ["Avocate"],
} as DeputyEntity;
const groups = [{ label: "Rassemblement National", codes: ["RN"] }] as GroupEntity[];
const ask = (query: string, who = deputy, now = "2026-12-27") => answerFactUseCase(query, who, groups, new Date(now));

describe("answerFactUseCase", () => {
    it.each([
        ["Quel âge à Marine le pen", "Marine Le Pen a 58 ans (née le 5 août 1968)."],
        ["date de naissance de Marine Le Pen", "Marine Le Pen a 58 ans (née le 5 août 1968)."],
        ["quand est née Marine Le Pen ?", "Marine Le Pen a 58 ans (née le 5 août 1968)."],
        ["de quel groupe est Marine Le Pen", "Dernier groupe de Marine Le Pen : Rassemblement National."],
        ["le parti politique de Marine Le Pen", "Dernier groupe de Marine Le Pen : Rassemblement National."],
        ["quel est le département de Marine Le Pen", "Marine Le Pen a été élue dans : Pas-de-Calais."],
        ["d'où vient Marine Le Pen", "Marine Le Pen a été élue dans : Pas-de-Calais."],
        ["quel est le métier de Marine Le Pen", "Profession déclarée par Marine Le Pen : Avocate."],
        ["que fait-elle dans la vie Marine Le Pen", null],
        ["profession de Marine Le Pen", "Profession déclarée par Marine Le Pen : Avocate."],
    ])("« %s »", (query, expected) => {
        expect(ask(query)).toBe(expected);
    });

    it("does not count a birthday still to come", () => {
        expect(ask("quel âge a Marine Le Pen", deputy, "2026-08-04")).toContain("57 ans");
    });

    it.each(["présence de Marine Le Pen", "les questions de Marine Le Pen sur le département"])(
        "stays silent on « %s »",
        (query) => {
            expect(ask(query)).toBeNull();
        },
    );

    it("stays silent when the fact is unknown", () => {
        expect(ask("quel âge a Marine Le Pen", { ...deputy, birthDate: null })).toBeNull();
    });
});
