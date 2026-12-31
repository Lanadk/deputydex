import { getCanonicalGroupTheme, getGroupFullLabel } from "@lanadk/deputydex-ui/theme";
import type { DossierDetailDTO } from "@/app/contracts/api.types";

export interface GroupeAmendements {
    label: string;
    color: string;
    /** `null` : le groupe a changé de code en cours de route, et la liste des amendements n'en filtre qu'un. */
    code: string | null;
    deposes: number;
    adoptes: number;
}

/** Les amendements par groupe ; un groupe qui a changé de code n'y est qu'une fois. */
export function buildGroupes(groupes: DossierDetailDTO["groupes"]): GroupeAmendements[] {
    const byLabel = new Map<string, GroupeAmendements>();
    for (const { code, deposes, adoptes } of groupes) {
        const label = getGroupFullLabel(code);
        const known = byLabel.get(label);
        byLabel.set(label, known
            ? { ...known, code: null, deposes: known.deposes + deposes, adoptes: known.adoptes + adoptes }
            : { label, color: getCanonicalGroupTheme(code).chart, code, deposes, adoptes });
    }
    return [...byLabel.values()].sort((a, b) => b.deposes - a.deposes);
}
