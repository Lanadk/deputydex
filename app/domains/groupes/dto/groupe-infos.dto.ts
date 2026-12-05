export type GroupeInfosDTO = {
    legislature: number;
    groupeLabel: string;
    groupeCode: string;
    groupePosition: 'Droite' | 'Centre' | 'Gauche' | null;
    groupeCountMembers: number;
    groupeRank: number;
    groupeYearOfCreation: string | null,
    groupeWebSite: string | null;
    groupeImg: string | "";
    groupePresidentFullName: string;
    groupeQualitySexLabel: string;
    groupeSeatsSharePercent: number;
};