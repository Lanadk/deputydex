/*
 * La brique « Qui » : femmes ou hommes, âge, profession, département ou région,
 * ministère interrogé. Ces critères ne valent que collés à « député », « élu »
 * ou « quels » : « les agriculteurs » est un sujet, « les députés agriculteurs »
 * désigne des auteurs.
 */

/** « député », « quels », « élues »… : ce qui annonce qu'on parle des auteurs. */
export const PEOPLE = "(?:deputes?|deputees?|elus?|elues?|parlementaires?|quels?|quelles?)";

export const GENDERS: { gender: "F" | "M"; label: string; pattern: RegExp }[] = [
    {
        gender: "F",
        label: "femmes",
        pattern:
            /\b(?:femmes (?:deputees?|elues?|parlementaires)|(?:deputees?|elues?) femmes|quelles? femmes|deputees|elues)\b|^(?:(?:_|combien|liste|y|a|t|il|de|des) )+femmes$/,
    },
    {
        gender: "M",
        label: "hommes",
        pattern:
            /\b(?:hommes (?:deputes?|elus?|parlementaires)|(?:deputes?|elus?) hommes|quels? hommes)\b|^(?:(?:_|combien|liste|y|a|t|il|de|des) )+hommes$/,
    },
];

export type AgeRange = { min: number; max: number; label: string };

/** Nombres : les bornes citées ; sinon une tranche nommée. */
export const AGE_PATTERNS: { pattern: RegExp; read: (match: RegExpExecArray) => AgeRange }[] = [
    {
        pattern: new RegExp(`\\b${PEOPLE} (?:ages? |agees? )?(?:de )?entre (\\d{2}) et (\\d{2}) ans\\b`),
        read: ([, min, max]) => ({ min: Number(min), max: Number(max), label: `de ${min} à ${max} ans` }),
    },
    {
        pattern: new RegExp(`\\b${PEOPLE} (?:[a-z]+ )?(?:ages? |agees? )?(?:de )?moins de (\\d{2}) ans\\b`),
        read: ([, max]) => ({ min: 0, max: Number(max) - 1, label: `de moins de ${max} ans` }),
    },
    {
        pattern: new RegExp(`\\b${PEOPLE} (?:[a-z]+ )?(?:ages? |agees? )?(?:de )?plus de (\\d{2}) ans\\b`),
        read: ([, min]) => ({ min: Number(min) + 1, max: 200, label: `de plus de ${min} ans` }),
    },
    {
        pattern:
            /\b(?:jeunes (?:deputes?|deputees?|elus?|elues?)|(?:deputes?|deputees?|elus?|elues?) (?:les plus )?jeunes|benjamins?)\b/,
        read: () => ({ min: 0, max: 34, label: "de moins de 35 ans" }),
    },
    {
        pattern:
            /\b(?:(?:deputes?|deputees?|elus?|elues?) (?:les plus )?(?:ages?|agees?|seniors?)|doyens? (?:des deputes)?)\b/,
        read: () => ({ min: 65, max: 200, label: "de 65 ans et plus" }),
    },
    {
        pattern: new RegExp(
            `\\b(?:${PEOPLE} )?(trentenaires?|quadragenaires?|quinquagenaires?|sexagenaires?|septuagenaires?)\\b`,
        ),
        read: ([, word = ""]) => {
            const min = word.startsWith("tren")
                ? 30
                : word.startsWith("quad")
                  ? 40
                  : word.startsWith("quin")
                    ? 50
                    : word.startsWith("sex")
                      ? 60
                      : 70;
            return { min, max: min + 9, label: `de ${min} à ${min + 9} ans` };
        },
    },
];

/** `words` : comment on le dit ; `jobs` : ce qu'on lit dans la profession déclarée. */
export const PROFESSIONS: { label: string; words: string; jobs: RegExp }[] = [
    {
        label: "agriculteurs",
        words: "agriculteurs?|agricultrices?|exploitants? agricoles?|paysans?|paysannes?|fermiers?",
        jobs: /agricul|exploitant/,
    },
    { label: "éleveurs", words: "eleveurs?|eleveuses?", jobs: /eleveu|elevage/ },
    { label: "viticulteurs", words: "viticulteurs?|viticultrices?|vignerons?|vigneronnes?", jobs: /vitic|vigner/ },
    { label: "avocats", words: "avocats?|avocates?|juristes?", jobs: /avocat|juriste/ },
    { label: "magistrats", words: "magistrats?|magistrates?|juges?", jobs: /magistrat|juge/ },
    { label: "médecins", words: "medecins?|docteurs?|praticiens?", jobs: /medecin|chirurgien|praticien/ },
    { label: "infirmiers", words: "infirmiers?|infirmieres?", jobs: /infirm/ },
    {
        label: "professionnels de santé",
        words: "soignants?|soignantes?|professionnels? de (?:la )?sante|pharmaciens?|pharmaciennes?|veterinaires?|dentistes?|kinesitherapeutes?",
        jobs: /medecin|infirm|pharmac|veterinaire|dentiste|kine|sage femme|aide soignant|chirurgien|sante/,
    },
    {
        label: "enseignants",
        words: "enseignants?|enseignantes?|professeurs?|professeures?|profs?|instituteurs?|institutrices?",
        jobs: /enseign|professeur|institut/,
    },
    {
        label: "chefs d'entreprise",
        words: "chefs? d entreprises?|entrepreneurs?|entrepreneuses?|patrons?|patronnes?|dirigeants? d entreprises?",
        jobs: /chef d entreprise|chefs d entreprise|entrepreneur|dirigeant|gerant|president directeur/,
    },
    { label: "commerçants", words: "commercants?|commercantes?", jobs: /commerc/ },
    { label: "artisans", words: "artisans?|artisanes?", jobs: /artisan/ },
    { label: "cadres", words: "cadres?", jobs: /cadre/ },
    { label: "fonctionnaires", words: "fonctionnaires?|agents? publics?", jobs: /fonction publique|fonctionnaire/ },
    { label: "employés", words: "employes?|employees?|salaries?|salariees?", jobs: /employe|salarie/ },
    { label: "ouvriers", words: "ouvriers?|ouvrieres?", jobs: /ouvrier/ },
    { label: "ingénieurs", words: "ingenieurs?|ingenieures?", jobs: /ingenieur/ },
    { label: "journalistes", words: "journalistes?", jobs: /journalis/ },
    { label: "consultants", words: "consultants?|consultantes?", jobs: /consultant|conseil/ },
    { label: "étudiants", words: "etudiants?|etudiantes?", jobs: /etudiant/ },
    { label: "retraités", words: "retraites?|retraitees?", jobs: /retraite/ },
    { label: "militaires", words: "militaires?", jobs: /militaire/ },
    { label: "policiers", words: "policiers?|policieres?|gendarmes?", jobs: /polic|gendarme/ },
    { label: "professions libérales", words: "professions? liberales?", jobs: /liberal/ },
    { label: "sans profession déclarée", words: "sans profession(?: declaree)?", jobs: /sans profession/ },
];

/** Une région vaut ses départements (noms tels que dans les mandats). */
export const REGIONS: Record<string, string[]> = {
    "Auvergne-Rhône-Alpes": [
        "Ain",
        "Allier",
        "Ardèche",
        "Cantal",
        "Drôme",
        "Isère",
        "Loire",
        "Haute-Loire",
        "Puy-de-Dôme",
        "Rhône",
        "Savoie",
        "Haute-Savoie",
    ],
    "Bourgogne-Franche-Comté": [
        "Côte-d'Or",
        "Doubs",
        "Jura",
        "Nièvre",
        "Haute-Saône",
        "Saône-et-Loire",
        "Yonne",
        "Territoire de Belfort",
    ],
    Bretagne: ["Côtes-d'Armor", "Finistère", "Ille-et-Vilaine", "Morbihan"],
    "Centre-Val de Loire": ["Cher", "Eure-et-Loir", "Indre", "Indre-et-Loire", "Loir-et-Cher", "Loiret"],
    "Grand Est": [
        "Ardennes",
        "Aube",
        "Marne",
        "Haute-Marne",
        "Meurthe-et-Moselle",
        "Meuse",
        "Moselle",
        "Bas-Rhin",
        "Haut-Rhin",
        "Vosges",
    ],
    Alsace: ["Bas-Rhin", "Haut-Rhin"],
    Lorraine: ["Meurthe-et-Moselle", "Meuse", "Moselle", "Vosges"],
    "Hauts-de-France": ["Aisne", "Nord", "Oise", "Pas-de-Calais", "Somme"],
    "Île-de-France": [
        "Paris",
        "Seine-et-Marne",
        "Yvelines",
        "Essonne",
        "Hauts-de-Seine",
        "Seine-Saint-Denis",
        "Val-de-Marne",
        "Val-d'Oise",
    ],
    Normandie: ["Calvados", "Eure", "Manche", "Orne", "Seine-Maritime"],
    "Nouvelle-Aquitaine": [
        "Charente",
        "Charente-Maritime",
        "Corrèze",
        "Creuse",
        "Dordogne",
        "Gironde",
        "Landes",
        "Lot-et-Garonne",
        "Pyrénées-Atlantiques",
        "Deux-Sèvres",
        "Vienne",
        "Haute-Vienne",
    ],
    Occitanie: [
        "Ariège",
        "Aude",
        "Aveyron",
        "Gard",
        "Haute-Garonne",
        "Gers",
        "Hérault",
        "Lot",
        "Lozère",
        "Hautes-Pyrénées",
        "Pyrénées-Orientales",
        "Tarn",
        "Tarn-et-Garonne",
    ],
    "Pays de la Loire": ["Loire-Atlantique", "Maine-et-Loire", "Mayenne", "Sarthe", "Vendée"],
    "Provence-Alpes-Côte d'Azur": [
        "Alpes-de-Haute-Provence",
        "Hautes-Alpes",
        "Alpes-Maritimes",
        "Bouches-du-Rhône",
        "Var",
        "Vaucluse",
    ],
    PACA: ["Alpes-de-Haute-Provence", "Hautes-Alpes", "Alpes-Maritimes", "Bouches-du-Rhône", "Var", "Vaucluse"],
    Corse: ["Corse-du-Sud", "Haute-Corse"],
    "outre-mer": [
        "Guadeloupe",
        "Martinique",
        "Guyane",
        "Réunion",
        "Mayotte",
        "Nouvelle-Calédonie",
        "Polynésie Française",
        "Saint-Barthélemy et Saint-Martin",
        "Saint-Pierre-et-Miquelon",
        "Wallis-et-Futuna",
    ],
};

/** Autres noms d'un département ou d'une région. */
export const PLACE_ALIASES: Record<string, string> = {
    "la Réunion": "Réunion",
    "région parisienne": "Île-de-France",
    "outre mer": "outre-mer",
    "DOM-TOM": "outre-mer",
    "à l'étranger": "Français établis hors de France",
    "Français de l'étranger": "Français établis hors de France",
    "Côte d'Azur": "Alpes-Maritimes",
    "Pays basque": "Pyrénées-Atlantiques",
};

/**
 * Les portefeuilles : comment on les nomme, et le morceau d'intitulé qui les
 * désigne d'un gouvernement à l'autre.
 */
export const PORTFOLIOS: { words: string; match: string }[] = [
    { words: "sante", match: "sante" },
    { words: "interieur", match: "interieur" },
    { words: "justice", match: "justice" },
    { words: "economie", match: "economie" },
    { words: "finances", match: "finances" },
    { words: "comptes publics|budget", match: "comptes publics" },
    { words: "agriculture|alimentation", match: "agriculture" },
    { words: "transports?", match: "transports" },
    { words: "ecologie|environnement|transition ecologique", match: "ecolog" },
    { words: "transition energetique|energie", match: "energ" },
    { words: "biodiversite", match: "biodiversite" },
    { words: "education(?: nationale)?", match: "education" },
    { words: "enseignement superieur|recherche", match: "enseignement superieur" },
    { words: "travail|emploi", match: "travail" },
    { words: "solidarites?", match: "solidarites" },
    { words: "familles?", match: "famille" },
    { words: "autonomie", match: "autonomie" },
    { words: "handicap|personnes handicapees", match: "handicap" },
    { words: "europe", match: "europe" },
    { words: "affaires etrangeres|diplomatie", match: "etrangeres" },
    { words: "armees|defense", match: "armees" },
    { words: "anciens combattants|memoire", match: "combattants" },
    { words: "culture", match: "culture" },
    { words: "sports?", match: "sport" },
    { words: "jeunesse", match: "jeunesse" },
    { words: "logement|ville", match: "logement" },
    { words: "outre mer", match: "outre mer" },
    { words: "fonction publique", match: "fonction publique" },
    { words: "industrie", match: "industri" },
    { words: "commerce|artisanat|pme", match: "commerce" },
    { words: "numerique", match: "numerique" },
    { words: "tourisme", match: "tourisme" },
    { words: "mer|peche", match: "mer" },
    { words: "ruralite|amenagement du territoire", match: "ruralite" },
    { words: "collectivites(?: territoriales)?|territoires?", match: "territoire" },
    { words: "egalite(?: entre les femmes et les hommes)?|droits des femmes", match: "egalite" },
    { words: "enfance", match: "enfance" },
    { words: "premier ministre", match: "premier ministre" },
];

/** Surnoms des ministères. */
export const MINISTRY_NICKNAMES: Record<string, string> = {
    bercy: "economie",
    "place beauvau": "interieur",
    beauvau: "interieur",
    "quai d orsay": "etrangeres",
    "rue de grenelle": "education",
    chancellerie: "justice",
    "garde des sceaux": "justice",
    matignon: "premier ministre",
    "hotel de brienne": "armees",
};
