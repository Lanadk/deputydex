/*
 * Les demandes simples : un fait sur un député, ou une liste de députés.
 * Une phrase qui contient un autre sujet n'en est pas une.
 */
export type Fact = "age" | "group" | "department" | "job";

export const FACTS: { fact: Fact; pattern: RegExp }[] = [
    {
        fact: "age",
        pattern: /\b(age|agee)\b|\bdate de naissance\b|\bquand est nee?\b|\bnee? (quand|en quelle annee)\b/,
    },
    { fact: "group", pattern: /\b(groupe|parti|etiquette|bord politique)\b|\bappartient\b|\bsiege\b/ },
    {
        fact: "department",
        pattern:
            /\b(departement|circonscription|region)\b|\bd ou (vient|est)\b|\belue? ou\b|\bou est (il |elle )?elue?\b/,
    },
    { fact: "job", pattern: /\b(metier|profession|job)\b|\bfait (il |elle )?dans la vie\b/ },
];

const words = (list: string) => new Set(list.split(" "));

/** Les mots qui posent la question sans y ajouter un sujet. */
export const FACT_WORDS = words(
    "quel quelle quels quelles est de du des d a l le la les un une en au son sa ses il elle on t c ce qui dans ou vient " +
        "fait vie et pour politique bord quand annee date naissance ne nee age agee ans groupe parti etiquette appartient " +
        "siege departement circonscription region elu elue metier profession job depute deputee donne moi dis",
);

/** Les mots d'une demande de liste ou de comptage. */
export const ROSTER_WORDS = words(
    "liste lister listes depute deputes deputee deputees membre membres elu elus elue elues " +
        "qui sont est quels quelles tous toutes le la les l de du des d au aux en groupe parti donne moi affiche voir " +
        "combien nombre il y a t actuels actuellement mandat compte comptent ont",
);

/** La phrase parle de personnes. */
export const ASKS_PEOPLE = /\b(deputes?|deputees?|membres?|elus?|elues?)\b|\b(liste|combien)\b.*\b(femmes|hommes)\b/;
