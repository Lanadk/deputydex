import {
    DEPUTE,
    GROUPES,
    ASSEMBLEE,
    type ListeDuTheme,
} from "@/app/(ui)/components/methodologie/a-venir/commun";

export const LISTE_TRAVAIL: ListeDuTheme = {
    [DEPUTE]: [
        ["Amendements déposés", "depute:kpi-amendements-deposes"],
        ["Amendements adoptés", "depute:kpi-amendements-adoptes"],
        ["Taux d'adoption de ses amendements", "depute:kpi-amendements-taux"],
        ["Questions par mois de mandat", "depute:kpi-questions-par-mois"],
    ],
    [GROUPES]: [
        ["Amendements déposés par groupe", "stats:table-amendements-groupes", "legislatures.amendements-groupes"],
        ["Taux d'adoption des amendements par groupe", "legislatures.amendements-groupes-adoption"],
        ["Amendements des rapporteurs, par groupe", "stats:table-amendements-groupes-rapporteurs", "legislatures.amendements-groupes-rapporteurs"],
        ["Co-signatures d'amendements entre groupes", "stats:chart-amendements-cosignatures", "stats:table-amendements-cosignatures", "legislatures.amendements-cosignatures"],
    ],
    [ASSEMBLEE]: [
        ["Amendements déposés au total", "stats:kpi-amendements-deposes"],
        ["Taux d'adoption des amendements de députés", "stats:kpi-amendements-taux-deputes"],
        ["Taux d'adoption des amendements de rapporteurs", "stats:kpi-amendements-taux-rapporteurs"],
        ["Issue des amendements", "stats:chart-amendements-issues", "legislatures.amendements-issues"],
        ["Taux d'adoption selon l'auteur", "stats:chart-amendements-auteurs", "legislatures.amendements-adoption-auteurs"],
        ["Députés qui déposent le plus d'amendements", "stats:table-amendements-deputes", "legislatures.amendements-deputes-plus"],
        ["Députés qui font adopter le plus d'amendements", "legislatures.amendements-deputes-adoptes"],
        ["Rapporteurs qui font adopter le plus d'amendements", "stats:table-amendements-deputes-rapporteurs", "legislatures.amendements-rapporteurs-adoptes"],
        ["Textes les plus amendés", "stats:table-amendements-dossiers", "legislatures.amendements-dossiers"],
        ["Mots prononcés par groupe et par le Gouvernement", "stats:chart-paroles-mots", "legislatures.paroles-mots-camps"],
        ["Prises de parole par groupe et par le Gouvernement", "stats:chart-paroles-prises", "legislatures.paroles-prises-camps"],
        ["La parole de chaque camp", "stats:table-paroles-camps"],
        ["Orateurs qui parlent le plus", "stats:table-paroles-orateurs", "legislatures.paroles-orateurs-mots", "legislatures.paroles-orateurs-prises", "legislatures.paroles-gouvernement"],
        ["Députés qui reçoivent le plus de réponses", "legislatures.questions-deputes-reponses"],
        ["Classement des députés par questions posées", "stats:table-questions-deputes", "legislatures.questions-deputes-plus", "legislatures.questions-deputes-moins"],
    ],
};
