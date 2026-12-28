import type { GraphiqueId } from "@/app/domains/datasets/graphique-id";

export const BORNE_BASSE = "Un député assis en séance qui ne vote pas et ne parle pas n'est pas vu.";
export const CIRCONSCRIPTION = "Le travail en circonscription n'est pas mesuré.";

/** Ce que chaque graphique ne dit pas. Les `{mesure}` se remplissent avec `remplir`. */
export const LIMITES_GRAPHIQUES = {
    "cohesion-par-mois": [
        "Avec trois positions possibles, le chiffre ne peut pas descendre sous 33 %.",
        "Les absents ne comptent pas : un groupe peu présent peut paraître très uni.",
    ],
    "proximite-entre-groupes": [
        "Voter de la même façon ne signifie pas être allié : les raisons peuvent être opposées.",
        "Un seul vote exprimé suffit à donner la position d'un groupe.",
        "Deux groupes sans aucun scrutin comparable apparaissent à 0.",
    ],
    "mots-par-camp": [
        "Un mot n'est pas une durée : le débit varie d'un orateur à l'autre.",
        "Les barres ne sont pas rapportées à la taille des groupes.",
    ],
    "parole-des-orateurs": [
        "Les rapporteurs et les ministres arrivent en tête par fonction.",
        "Le nombre de paroles ne dit rien de leur contenu ni de leur effet.",
    ],
    "prises-de-parole-par-camp": [
        "Une prise de parole de deux mots compte autant qu'un long discours.",
        "Les rapporteurs et les ministres parlent beaucoup par fonction : ils répondent à chaque amendement.",
        "Les barres ne sont pas rapportées à la taille des groupes.",
    ],
    "calendrier-activite": [
        "Les prises de parole et les réunions de commission n'y sont pas : une case vide n'est pas une absence.",
        "Un vote par délégation colore la case alors que le député n'était pas là.",
        "La date d'un amendement est celle de son dépôt, pas celle du travail qu'il a demandé.",
    ],
    "jours-de-presence-par-mois": [BORNE_BASSE, "Un mois court ou de vacances donne une petite barre.", CIRCONSCRIPTION],
    "jours-de-presence-par-source": ["Une barre basse ne dit pas que le travail manque, seulement qu'il laisse peu de traces de ce type.", BORNE_BASSE, CIRCONSCRIPTION],
    "participation-par-mois": ["Un mois avec très peu de scrutins peut faire un pic ou un creux.", "Ne pas voter ne veut pas dire être absent : il peut siéger en commission au même moment."],
    "presence-comparaison": [BORNE_BASSE, CIRCONSCRIPTION, "Une barre « excusé » haute n'est pas une absence injustifiée."],
    "presence-par-annee-de-mandat": ["L'année en cours est provisoire.", BORNE_BASSE, CIRCONSCRIPTION],
    "presence-par-mois": [BORNE_BASSE, "Avec deux ou trois jours attendus, un seul jour fait varier beaucoup le mois.", CIRCONSCRIPTION],
    "votes-par-mois": ["Un nombre de votes n'est pas un taux : une journée de budget peut en compter des centaines."],
    "delais-de-reponse": [
        "Le délai médian ne porte que sur les questions qui ont reçu une réponse.",
        "Sur une législature en cours, les questions récentes n'ont pas encore eu le temps d'en recevoir.",
    ],
    "questions-par-groupe": [
        "Un grand groupe pose plus de questions : les barres ne sont pas rapportées à sa taille.",
        "Les non-inscrits ne forment pas un groupe. En 16ᵉ législature, leur total inclut les questions publiées juste après la dissolution.",
    ],
    "questions-par-ministere": [
        "Un ministère récent a eu moins de temps pour répondre.",
        "La part répondue d'un ministère disparu ne montera plus.",
    ],
    "questions-par-type": [
        "Le nombre de questions ne dit rien de leur qualité ni de leur effet.",
        "Le reste de l'activité d'un député n'est pas compté ici.",
    ],
    "themes-des-questions": [
        "Une question n'a qu'une rubrique, même si elle touche plusieurs sujets.",
    ],
    "participation-autour-du-seuil": [
        "Les autres excuses légales (maladie, mission) ne sont pas publiées : la retenue est une estimation maximale.",
        "Chaque session extraordinaire est juridiquement distincte ; faute de dates publiées, elle est rattachée à la session ordinaire qui la précède.",
    ],
    "remuneration-par-mois": [
        "C'est une estimation à partir du barème, pas un bulletin de paie.",
        "Les frais de mandat et le crédit collaborateurs ne sont pas un salaire : ils ne sont pas comptés.",
        "Les retenues en commission et le plafonnement lié aux mandats locaux ne sont pas pris en compte.",
    ],
    "score-d-activite": [
        "Le score compte des actes, il ne juge ni leur qualité ni les positions défendues.",
        "Le travail en circonscription est invisible.",
        "Sur un thème, tous les députés sans aucune activité ont 0.",
    ],
    "fidelite-au-groupe": [
        "Les votes par délégation sont comptés.",
        "Un député non inscrit n'a pas de fidélité : il n'a pas de groupe à suivre.",
        "Un taux élevé peut reposer sur très peu de votes si le député vote rarement.",
        "Voter comme son groupe ne dit rien des convictions, ni des débats internes.",
    ],
    "hemicycle-d-un-scrutin": [
        "« Absent » veut dire sans vote enregistré, pas forcément hors de l'hémicycle.",
        "Un vote par délégation est affiché comme un vote en personne.",
        "Le siège est celui du mandat tel que publié par l'Assemblée.",
    ],
    "repartition-des-votes": [
        "Les absences ne figurent pas : l'Assemblée ne liste que les votants et les non-votants déclarés.",
        "Un vote par délégation est compté comme les autres.",
    ],
} satisfies Partial<Record<GraphiqueId, string[]>>;
