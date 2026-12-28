import { passageOf } from "@/app/domains/assistant/source-passage";

const filler = "Mes chers collègues, je vous remercie de votre présence ce soir. ".repeat(20);

it("choisit le passage dont parle la réponse, au début d'une phrase", () => {
    const passage = passageOf([`${filler}Le nucléaire garantit notre souveraineté énergétique. ${filler}`], "Il défend la souveraineté énergétique par le nucléaire.");

    expect(passage).toContain("Le nucléaire garantit notre souveraineté énergétique.");
    expect(passage).toMatch(/^… (?:Mes|Le) .* …$/);
});

it("rend un texte court en entier", () => {
    expect(passageOf(["À la saint glinglin !"], "Autre chose")).toBe("À la saint glinglin !");
});

it("ne rend rien quand aucun passage ne s'en approche, ou sans texte", () => {
    expect(passageOf([filler], "Il parle du nucléaire.")).toBeNull();
    expect(passageOf([], "Il parle du nucléaire.")).toBeNull();
    expect(passageOf([""], "Il parle du nucléaire.")).toBeNull();
});
