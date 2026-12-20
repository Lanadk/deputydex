import { buildHatvpPresentation, DEPUTE_HATVP_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/transparence/hatvp.sections";

describe("Fiche député — section Déclarations HATVP", () => {
    it("charge l'identité et en tire le lien HATVP et le nom complet", async () => {
        global.fetch = jest.fn(async (url: string) => {
            if (url === "/api/deputes/PA1/identity/17") {
                return { ok: true, json: async () => ({ prenom: "Jeanne", nom: "Martin", lienHatvp: "https://www.hatvp.fr/x" }) };
            }
            return { ok: false, json: async () => ({}) };
        }) as unknown as typeof fetch;

        const data = await DEPUTE_HATVP_SECTION.gatewayFn!({ uid: "PA1", legislature: 17 });

        expect(data).toEqual({ "hatvp-presentation": { lienHatvp: "https://www.hatvp.fr/x", nomComplet: "Jeanne Martin" } });
    });

    it("renvoie vers la HATVP quand le lien est connu", () => {
        const items = buildHatvpPresentation({ lienHatvp: "https://www.hatvp.fr/x", nomComplet: "Jeanne Martin" });

        expect(items).toContainEqual({
            type: "source",
            label: "Déclarations de Jeanne Martin sur le site de la HATVP",
            href: "https://www.hatvp.fr/x",
        });
    });

    it("sans lien : le dit sans conclure à l'absence de déclaration, et renvoie vers le site de la HATVP", () => {
        const items = buildHatvpPresentation({ lienHatvp: null, nomComplet: "Jeanne Martin" });

        expect(items).toContainEqual({
            type: "text",
            content:
                "L'Assemblée nationale ne fournit pas de lien vers la HATVP pour ce député. " +
                "Cela ne signifie pas qu'il n'a pas déposé de déclaration : elle peut exister sur le site de la HATVP.",
        });
        const sources = items.filter((i) => i.type === "source");
        expect(sources).toEqual([{ type: "source", label: "Rechercher sur le site de la HATVP", href: "https://www.hatvp.fr/" }]);
    });
});
