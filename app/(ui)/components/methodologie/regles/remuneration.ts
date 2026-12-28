import type { MethodologieFiche } from "@/app/(ui)/components/methodologie/methodologie.types";
import {
    F_REMUNERATION_BRUT,
    F_REMUNERATION_RETENUE,
    F_REMUNERATION_RETENUE_SIMULEE,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import { TEXTES_REMUNERATION } from "@/app/domains/datasets/references/regles-remuneration";

export const REGLES_REMUNERATION = {
    estimation: { ...TEXTES_REMUNERATION.estimation, formules: [F_REMUNERATION_BRUT] },
    retenue: { ...TEXTES_REMUNERATION.retenue, formules: [F_REMUNERATION_RETENUE] },
    simulation: { ...TEXTES_REMUNERATION.simulation, formules: [F_REMUNERATION_RETENUE_SIMULEE] },
} satisfies Record<string, MethodologieFiche>;
