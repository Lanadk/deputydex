import { createReadRoute } from "@/app/_shared/result-pattern/create-read-route";
import { parseLegislatureParams } from "@/app/domains/legislatures/parse-legislature";
import { getDeputesCardsSampleUseCase } from "@/app/domains/deputes/use-cases/get-deputes-cards-sample.use-case";
import { prismaDeputesCardsRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-cards.repository";

/**
 * Échantillon représentatif (proportionnel aux effectifs par groupe) des
 * cartes députés d'une législature — utilisé par le mur de cartes de
 * l'accueil, qui n'affiche que quelques dizaines de cartes. Tirage
 * déterministe : voir `sampleDeputesCards`.
 */
export const GET = createReadRoute({
    parseParams: (params: { legislature: string }) => parseLegislatureParams(params),
    run: ({ legislature }) => getDeputesCardsSampleUseCase(prismaDeputesCardsRepository, legislature),
    cacheKey: ({ legislature }) => ["depute-cards-sample", legislature],
});
