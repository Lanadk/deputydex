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
        resume: "Les jours de séance avec au moins un vote public, et les jours où il est convoqué à une réunion dont il est membre.",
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
            "Un vote par délégation ne compte pas : c'est un collègue qui l'émet. Cela représente 13 % des votes des législatures 16 et 17 (mesure de novembre 2026).",
            "Une présence un jour où le député n'était pas attendu est enregistrée, mais n'entre pas dans le taux.",
        ],
        limites: ["C'est une borne basse : un député assis en séance qui ne vote pas et ne parle pas n'est pas vu."],
        technique: ["presence/aggregations/mv_deputes_presence_jour.sql"],
    },
    seancesSansVote: {
        id: "seances-sans-vote",
        title: "Pourquoi les questions au Gouvernement ne comptent-elles pas ?",
        resume: "Sans vote, les données ne montrent que les orateurs. Compter ces jours inventerait des absences.",
        regles: [
            "31 jours de séance sans aucun scrutin public en 16ᵉ législature, 40 en 17ᵉ (mesure de novembre 2026).",
            "Ces jours-là, environ 60 orateurs apparaissent en moyenne sur 576 députés, alors que l'hémicycle est souvent plein.",
            "Une prise de parole ces jours reste une présence, hors du taux.",
            "Les motions de censure sont traitées de même : seuls les votes « pour » sont enregistrés.",
        ],
        technique: ["presence/aggregations/mv_deputes_presence_jour.sql"],
    },
    leTaux: {
        id: "le-taux",
        title: "Comment le taux est-il calculé ?",
        resume: "Jours présents parmi les jours attendus, divisés par le nombre de jours attendus.",
        regles: [
            "Pour un groupe ou l'Assemblée, on additionne les jours de tous les membres avant de diviser : ce n'est pas la moyenne des taux individuels.",
            "Un député qui change de groupe compte dans chacun pour la période où il y siégeait.",
        ],
        formules: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION],
        technique: ["presence/aggregations/agg_deputes_presence.sql", "presence/aggregations/agg_groupes_presence.sql"],
    },
    troisParticipations: {
        id: "trois-participations",
        title: "Pourquoi trois chiffres différents pour « la participation aux votes » ?",
        resume: "Parce qu'ils ne répondent pas à la même question. Avant de comparer deux chiffres, vérifiez lequel vous lisez.",
        regles: [
            "Présence : « Était-il là ? » Votes en personne seulement, sur tous les scrutins publics hors motions de censure.",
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
        title: "Un taux de 55 %, est-ce beaucoup ?",
        resume: "C'est proche du milieu. En 17ᵉ législature, la moitié des députés sont au-dessus d'environ 53 %, l'autre moitié en dessous.",
        regles: [
            "Les taux vont d'environ 12 % à 82 % parmi les députés ayant au moins 50 jours attendus (mesure de novembre 2026).",
            "Un taux calculé sur quelques semaines de mandat ne se compare pas à un taux sur plusieurs années.",
        ],
        sources: [{ label: "deputydex-data : démarche et mesures de présence", href: "https://github.com/Lanadk/deputydex-data/blob/master/src/sql/scripts/presence/README.md" }],
    },
} satisfies Record<string, MethodologieFiche>;
