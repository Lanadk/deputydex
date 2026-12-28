import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";
import {
    F_DEPUTE_COMMISSION,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_TAUX,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import { TEXTES_PRESENCE } from "@/app/domains/datasets/references/regles-presence";

export const REGLES_PRESENCE = {
    jourAttendu: TEXTES_PRESENCE.jourAttendu,
    preuveDePresence: TEXTES_PRESENCE.preuveDePresence,
    seancesSansVote: TEXTES_PRESENCE.seancesSansVote,
    leTaux: { ...TEXTES_PRESENCE.leTaux, formules: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION] },
    troisParticipations: { ...TEXTES_PRESENCE.troisParticipations, formules: [F_DEPUTE_SCRUTINS] },
    ordresDeGrandeur: TEXTES_PRESENCE.ordresDeGrandeur,
} satisfies Record<string, MethodologieFiche>;
