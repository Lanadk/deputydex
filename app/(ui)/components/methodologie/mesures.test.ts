import { avecMesures } from "@/app/(ui)/components/methodologie/mesures";
import { remplir, valeursDe } from "@/app/domains/datasets/mesures-texte";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";
import type { MesuresLegislatureDTO } from "@/app/domains/datasets/dto/mesures-methodologie.dto";

const legislature = (n: number, surcharge: Partial<MesuresLegislatureDTO> = {}): MesuresLegislatureDTO => ({
    legislature: n, donneesAu: "2001-01-20", effectifMoyen: 200, tauxPresence: 56.3, tauxParticipationScrutins: 21.3,
    votesExprimes: 1000, votesParDelegation: 100, joursSeanceSansScrutin: 3, orateursMoyensSansScrutin: 20,
    presenceMediane: 57.3, presenceMin: 12.1, presenceMax: 90.2, joursAnnoncesNonTenus: 8, positionsPubliees: 200, positionsContredites: 6,
    ...surcharge,
});
const seuilsScore = { votes_solennels: 5, scrutins_ordinaires: 100, commission: 10, interventions: 3 };
const valeurs = valeursDe({ legislatures: [legislature(98, { votesExprimes: 3000 }), legislature(99)], seuilsScore });

describe("chiffres des pages Méthodologie", () => {
    it("parle de la dernière législature, et cumule les délégations", () => {
        expect(valeurs).toMatchObject({ legislature: "99ᵉ", legislatures: "98 et 99", partDelegations: "5 %", mediane: "57 %", partInvisible: "90 %", positionsContredites: "3 %" });
    });

    it("ne montre pas une phrase dont une mesure manque", () => {
        expect(remplir("Médiane : {mediane}.", {})).toBeNull();
        expect(remplir("Sans chiffre.", {})).toBe("Sans chiffre.");
    });

    const phrases = (g: ReturnType<typeof avecMesures>) => [
        ...g.regles.flatMap((r) => [r.resume, r.justification, ...(r.regles ?? []), ...(r.limites ?? [])]),
        ...g.choix.flatMap((c) => [c.reponse, c.cle?.valeur, c.cle?.legende]),
        ...g.limites,
    ].filter(Boolean).join("\n");
    const TROU = /\{[a-z][\w.]*\}/i;

    it("complète tous les textes de toutes les pages : aucun nom de mesure inconnu", () => {
        for (const graphique of GRAPHIQUES) {
            const rempli = avecMesures(graphique, valeurs);
            expect(rempli.regles).toHaveLength(graphique.regles.length);
            expect(rempli.choix).toHaveLength(graphique.choix.length);
            expect(rempli.limites).toHaveLength(graphique.limites.length);
            expect(phrases(rempli)).not.toMatch(TROU);
        }
    });

    it("sans mesures, aucune phrase ne s'affiche avec un trou", () => {
        for (const graphique of GRAPHIQUES) expect(phrases(avecMesures(graphique, {}))).not.toMatch(TROU);
    });
});
