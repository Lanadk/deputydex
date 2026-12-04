export type GroupeBreakdownItem = {
    label: string;
    acteursCount: number;
    percentInGroupe: number;
};

export type GroupeExtremeAge = {
    nom: string;
    age: number;
};

export type GroupeCompositionDTO = {
    countActifMembers: number | null;
    averageMemberAge: number | null;
    averageFemmePercent: number | null;
    averageCumulatedMandat: number | null;
    trancheAge: GroupeBreakdownItem[];
    parite: {
        homme: number;
        femme: number;
    } | null;
    topDepartementsElection: {
        label: string;
        count: number;
    }[];
    topDepartementsNaissance: {
        label: string;
        count: number;
    }[];
    topPaysNaissance: {
        label: string;
        count: number;
    }[];
    professionFamilles: {
        totalActeursCount: number;
        data: GroupeBreakdownItem[];
    };
    professionCategories: {
        totalActeursCount: number;
        data: GroupeBreakdownItem[];
    };
    extremes: {
        plusAge: GroupeExtremeAge | null;
        plusJeune: GroupeExtremeAge | null;
    };
};
