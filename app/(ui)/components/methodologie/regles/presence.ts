import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";
import {
    F_DEPUTE_COMMISSION,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_TAUX,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";

export const REGLES_PRESENCE = {
    jourAttendu: {
        id: "jour-attendu",
        title: "Quand un député est-il attendu ?",
        resume: "Les jours de séance avec au moins un scrutin public (hors motion de censure), et les jours où il est convoqué à la réunion d'un organe dont il est membre.",
        regles: [
            "Seule une séance réellement tenue compte : compte rendu publié ou scrutin public. L'agenda ne suffit pas.",
            "La période commence à la prise de fonction et s'arrête à la fin du mandat.",
            "Un député nommé au Gouvernement n'est plus attendu dès sa nomination.",
            "Un remplaçant arrivé en cours de route n'est attendu qu'à partir de son arrivée.",
        ],
        justification: "Compter en jours, et non en scrutins, évite qu'une seule journée de budget, avec des centaines de votes, pèse plus que des semaines entières.",
        technique: ["presence/aggregations/mv_deputes_presence_jour.sql"],
    },
    preuveDePresence: {
        id: "preuve-de-presence",
        title: "Qu'est-ce qui prouve une présence ?",
        resume: "Un vote en personne, une prise de parole, une interruption, la présidence de la séance, ou une présence notée en réunion.",
        regles: [
            "Un vote par délégation ne compte pas : c'est un collègue qui l'émet. Cela représente {partDelegations} des votes des législatures {legislatures} (données au {donneesAu}).",
            "Une présence un jour où le député n'était pas attendu est enregistrée, mais n'entre pas dans le taux.",
        ],
        limites: ["C'est une borne basse : un député assis en séance qui ne vote pas et ne parle pas n'est pas vu."],
        technique: ["presence/aggregations/mv_deputes_presence_jour.sql"],
    },
    seancesSansVote: {
        id: "seances-sans-vote",
        title: "Pourquoi les questions au Gouvernement ne comptent-elles pas ?",
        resume: "Sans vote, les données ne montrent que les orateurs. Les compter créerait des absences artificielles.",
        regles: [
            "Jours de séance sans aucun scrutin public : {joursSansScrutin} (données au {donneesAu}).",
            "Ces jours-là, en {legislature} législature, {orateurs} orateurs apparaissent en moyenne sur {effectif} députés, alors que l'hémicycle est souvent plein.",
            "Une prise de parole ces jours reste une présence, hors du taux.",
            "Les motions de censure sont traitées de même : seuls les votes « pour » sont enregistrés.",
        ],
        technique: ["presence/aggregations/mv_deputes_presence_jour.sql"],
    },
    leTaux: {
        id: "le-taux",
        title: "Comment le taux est-il calculé ?",
        resume: "Le nombre de jours attendus où il est présent, divisé par le nombre de jours attendus.",
        regles: [
            "Pour un groupe ou l'Assemblée, on additionne les jours de tous les membres avant de diviser : ce n'est pas la moyenne des taux individuels.",
            "Un député qui change de groupe compte dans chacun pour la période où il y siégeait.",
        ],
        formules: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION],
        technique: ["presence/aggregations/agg_deputes_presence.sql", "presence/aggregations/agg_groupes_presence.sql"],
    },
    troisParticipations: {
        id: "trois-participations",
        title: "Pourquoi plusieurs chiffres de participation aux votes ?",
        resume: "Parce qu'ils ne répondent pas à la même question. Avant de comparer deux chiffres, vérifiez lequel vous lisez.",
        regles: [
            "Présence : « Était-il là ? » Votes en personne seulement, sur tous les scrutins publics hors motions de censure.",
            "Participation aux votes : « A-t-il pris position ? » Délégations comprises, sur tous les scrutins publics hors motions de censure.",
            "Score d'activité : « S'est-il exprimé ? » Délégations comprises, votes solennels et scrutins ordinaires comptés séparément.",
            "Retenue sur l'indemnité : « Le Règlement le sanctionne-t-il ? » Délégations comprises, votes solennels seulement, session par session.",
        ],
        justification: "La délégation est une excuse légale pour le Règlement, mais elle ne dit rien de la présence physique.",
        formules: [F_DEPUTE_SCRUTINS],
        technique: [
            "presence/aggregations/mv_deputes_presence_jour.sql",
            "score/aggregations/mv_deputes_score_valeurs.sql",
            "remuneration/aggregations/mv_deputes_scrutins_solennels_sessions.sql",
        ],
    },
    ordresDeGrandeur: {
        id: "ordres-de-grandeur",
        title: "Comment situer un taux de présence ?",
        resume: "En {legislature} législature, le député médian est présent {mediane} des jours attendus : la moitié des députés font mieux, l'autre moitié moins.",
        regles: [
            "Les taux vont de {presenceMin} à {presenceMax} parmi les députés ayant au moins 50 jours attendus (données au {donneesAu}).",
            "Un taux calculé sur quelques semaines de mandat ne se compare pas à un taux sur plusieurs années.",
        ],
        sources: [{ label: "deputydex-etl : démarche et mesures de présence", href: "https://github.com/Deputydex/deputydex-etl/blob/master/src/sql/scripts/presence/README.md" }],
    },
} satisfies Record<string, MethodologieFiche>;
