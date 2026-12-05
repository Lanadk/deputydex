export type ProfessionFamilleRow = {
    profession_famille: string;
    nb_acteurs: number;
    nb_total_groupe: number;
    pct_dans_groupe: number;
};

export type ProfessionCategorieRow = {
    profession_categorie: string;
    nb_acteurs: number;
    nb_total_groupe: number;
    pct_dans_groupe: number;
};

export type DepartemenBirthtRow = {
    departement: string;
    nb_acteurs: number;
    pct_dans_groupe: number;
};

export type DepartementElectionRow = {
    election_departement: string;
    nb_acteurs: number;
    pct_dans_groupe: number;
};

export type PaysNaissanceRow = {
    pays: string;
    nb_acteurs: number;
    pct_dans_groupe: number;
};

export type TrancheAgeRow = {
    tranche_age: string;
    nb_acteurs: number;
    pourcentage: number;
};

export type ExtremeAgeRow = {
    nom: string;
    prenom: string;
    age: number;
};

export type GroupeCompositionEntity = {
    groupeCountMembers: number | null;
    averageAge: number | null;
    averageCumulatedYears: number | null;
    parite: {
        nb_hommes: number;
        nb_femmes: number;
        nb_total: number;
        pct_hommes: number;
        pct_femmes: number;
    } | null;
    topDepartementsElection: DepartementElectionRow[];
    topPaysNaissance: PaysNaissanceRow[];
    topDepartementsNaissance: DepartemenBirthtRow[];
    professionFamilles: ProfessionFamilleRow[];
    professionCategories: ProfessionCategorieRow[];
    trancheAge: TrancheAgeRow[];
    extremes: {
        plusAge: ExtremeAgeRow | null;
        plusJeune: ExtremeAgeRow | null;
    };
};