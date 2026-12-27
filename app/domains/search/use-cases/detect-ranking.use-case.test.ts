import { detectRankingUseCase, detectUnrankedUseCase } from "@/app/domains/search/use-cases/detect-ranking.use-case";

// Phrases telles que l'analyse les reçoit : sans accents ni majuscules.
describe("rankings the rates would get wrong", () => {
    it.each([
        "qui vote le plus contre son groupe",
        "quels deputes ont le plus vote contre",
        "quel depute vote le moins pour",
        "qui s abstient le plus",
        "qui participe le moins aux votes solennels",
        "classement des deputes aux scrutins ordinaires",
    ])("does not rank « %s » on participation", (sentence) => {
        expect(detectRankingUseCase(sentence)).toBeNull();
        expect(detectUnrankedUseCase(sentence)).not.toBeNull();
    });

    it.each(["qui vote le moins", "quels deputes sont les plus absents", "qui a le plus participe"])(
        "still ranks « %s »",
        (sentence) => {
            expect(detectUnrankedUseCase(sentence)).toBeNull();
            expect(detectRankingUseCase(sentence)).not.toBeNull();
        },
    );

    it.each(["quel groupe le plus souvent vote contre", "les votes solennels sur les retraites"])(
        "leaves « %s » alone",
        (sentence) => {
            expect(detectUnrankedUseCase(sentence)).toBeNull();
        },
    );
});