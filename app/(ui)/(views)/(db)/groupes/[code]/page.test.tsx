/**
 * @jest-environment node
 */

const NOT_FOUND = new Error("NEXT_NOT_FOUND");
jest.mock("next/navigation", () => ({ notFound: jest.fn(() => { throw NOT_FOUND; }) }));
jest.mock("@/app/(ui)/gateways/groupes/groupes.gateway", () => ({ groupesGateway: { getGroupeLegislatures: jest.fn() } }));
jest.mock("@/app/(ui)/gateways/legislatures/legislatures.gateway", () => ({ legislaturesGateway: {} }));
jest.mock("@/app/(ui)/(views)/(db)/groupes/[code]/groupe-page-client", () => ({ __esModule: true, default: () => null }));

import GroupePage from "@/app/(ui)/(views)/(db)/groupes/[code]/page";
import { notFound } from "next/navigation";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";

const getGroupeLegislatures = groupesGateway.getGroupeLegislatures as jest.Mock;

function render(code: string) {
    return GroupePage({ params: Promise.resolve({ code }) });
}

describe("GroupePage (fiche groupe, serveur)", () => {
    // Les gateways n'ont pas les autres lectures ici : la lecture des données structurées échoue
    // (sans bloquer la page) et logge.
    beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
    afterEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
    });

    it("answers 404 (notFound) for a group code that never existed", async () => {
        getGroupeLegislatures.mockResolvedValue([]);

        await expect(render("INEXISTANT")).rejects.toBe(NOT_FOUND);
        expect(notFound).toHaveBeenCalled();
    });

    it("renders the page for a code that only existed in an old legislature (RE in 16e)", async () => {
        getGroupeLegislatures.mockResolvedValue([16]);

        await expect(render("RE")).resolves.toBeTruthy();
        expect(notFound).not.toHaveBeenCalled();
    });

    it("does not turn a failed read into a 404", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getGroupeLegislatures.mockRejectedValue(new Error("500"));

        await expect(render("RN")).resolves.toBeTruthy();
        expect(notFound).not.toHaveBeenCalled();
    });
});
