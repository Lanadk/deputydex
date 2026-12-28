import { remplir, type Valeurs } from "@/app/domains/datasets/mesures-texte";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";

const remplirListe = (textes: string[], valeurs: Valeurs) => textes.flatMap((t) => remplir(t, valeurs) ?? []);

/** La page d'un graphique avec ses chiffres : ce qui cite une mesure absente n'est pas montré. */
export function avecMesures(graphique: ExplicationGraphique, valeurs: Valeurs): ExplicationGraphique {
    return {
        ...graphique,
        // Une fiche dont le résumé cite une mesure absente n'a plus rien à dire : elle est retirée.
        regles: graphique.regles.flatMap((fiche) => {
            const resume = remplir(fiche.resume, valeurs);
            if (resume === null) return [];
            return [{
                ...fiche,
                resume,
                regles: fiche.regles && remplirListe(fiche.regles, valeurs),
                justification: (fiche.justification && remplir(fiche.justification, valeurs)) || undefined,
                limites: fiche.limites && remplirListe(fiche.limites, valeurs),
            }];
        }),
        choix: graphique.choix.flatMap((choix) => {
            const reponse = remplir(choix.reponse, valeurs);
            if (reponse === null) return [];
            const valeur = choix.cle && remplir(choix.cle.valeur, valeurs);
            const legende = choix.cle && remplir(choix.cle.legende, valeurs);
            return [{ ...choix, reponse, cle: valeur && legende ? { valeur, legende } : undefined }];
        }),
        limites: remplirListe(graphique.limites, valeurs),
    };
}
