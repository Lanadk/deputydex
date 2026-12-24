import { render, screen } from "@testing-library/react";
import { SkeletonCardsLib } from "@/app/(ui)/component-library/molecules/skeleton-cards/skeleton-cards-lib";

describe("SkeletonCardsLib", () => {
    it("annonce le chargement et dessine le nombre de cartes demandé", () => {
        render(<SkeletonCardsLib count={2} />);

        expect(screen.getByRole("status").children).toHaveLength(2);
    });
});
