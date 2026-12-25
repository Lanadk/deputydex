import type { MesuresMethodologieDTO } from "@/app/domains/datasets/dto/mesures-methodologie.dto";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";

/** Les valeurs à placer dans les textes, par nom ; une mesure inconnue est absente. */
export type Valeurs = Record<string, string>;

const nombre = (n: number, decimales = 0) => n.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
const pourcent = (n: number, decimales = 0) => `${nombre(n, decimales)} %`;
const jour = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const enumeration = (elements: string[]) => new Intl.ListFormat("fr-FR", { type: "conjunction" }).format(elements);
const rang = (legislature: number) => `${legislature}ᵉ`;

/**
 * Les textes parlent de la législature la plus récente, sauf les délégations et
 * les séances sans scrutin, données pour toutes les législatures suivies.
 */
export function valeursDe({ legislatures, seuilsScore }: MesuresMethodologieDTO): Valeurs {
    const valeurs: Valeurs = {};
    const poser = <T>(nom: string, mesure: T | null | undefined, ecrire: (m: T) => string) => {
        if (mesure !== null && mesure !== undefined) valeurs[nom] = ecrire(mesure);
    };

    for (const [theme, seuil] of Object.entries(seuilsScore)) valeurs[`seuil.${theme}`] = nombre(seuil);

    const derniere = legislatures.at(-1);
    if (!derniere) return valeurs;

    valeurs.legislature = rang(derniere.legislature);
    valeurs.legislatures = enumeration(legislatures.map((l) => String(l.legislature)));
    poser("donneesAu", derniere.donneesAu, jour);

    const votes = legislatures.reduce((total, l) => total + (l.votesExprimes ?? 0), 0);
    const delegations = legislatures.reduce((total, l) => total + (l.votesParDelegation ?? 0), 0);
    if (votes > 0) {
        valeurs.delegations = nombre(delegations);
        valeurs.votes = nombre(votes);
        valeurs.partDelegations = pourcent((100 * delegations) / votes);
    }
    valeurs.joursSansScrutin = enumeration(legislatures.map((l) => `${nombre(l.joursSeanceSansScrutin)} en ${rang(l.legislature)} législature`));

    const { orateursMoyensSansScrutin: orateurs, effectifMoyen: effectif } = derniere;
    poser("orateurs", orateurs, (n) => nombre(n));
    poser("effectif", effectif, (n) => nombre(n));
    if (orateurs !== null && effectif) valeurs.partInvisible = pourcent(100 - (100 * orateurs) / effectif);

    poser("mediane", derniere.presenceMediane, (n) => pourcent(n));
    poser("presenceMin", derniere.presenceMin, (n) => pourcent(n));
    poser("presenceMax", derniere.presenceMax, (n) => pourcent(n));
    poser("presence", derniere.tauxPresence, (n) => pourcent(n, 1));
    poser("participation", derniere.tauxParticipationScrutins, (n) => pourcent(n, 1));
    valeurs.joursNonTenus = nombre(derniere.joursAnnoncesNonTenus);

    const { positionsPubliees: publiees, positionsContredites: contredites } = derniere;
    if (publiees && contredites !== null) valeurs.positionsContredites = pourcent((100 * contredites) / publiees);

    return valeurs;
}

/** Le texte complété, ou `null` s'il cite une mesure absente : mieux vaut se taire qu'afficher un trou. */
export function remplir(texte: string, valeurs: Valeurs): string | null {
    let complet = true;
    const rempli = texte.replace(/\{([\w.]+)\}/g, (trou, nom: string) => {
        const valeur = valeurs[nom];
        if (valeur === undefined) complet = false;
        return valeur ?? trou;
    });
    return complet ? rempli : null;
}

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
