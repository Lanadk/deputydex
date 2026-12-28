import type { ReactNode } from "react";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { getCanonicalGroupTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

/** Les sigles sans autre sens, colorés même sans marque ; « EPR » est aussi un réacteur. Les plus longs en tête. */
const GROUP_CODES = "LFI-NUPES|LFI-NFP|SOC-NUPES|GDR-NUPES|ECOLO-NUPES|UDDPLR|ECOS|LIOT|LFI|GDR|RN";
/** Un groupe désigné par la réponse. */
const GROUP_MARK = String.raw`\{\{groupe [\w-]+\}\}`;
/** Un compte de voix : « 135 pour, », pas « 61,4 % contre 58,5 % » ni « 120 pour le RN ». */
const VOTES = String.raw`(?<![\d,.])\d+ (?:voix )?(?:pour|contre|abstentions?)(?=\s*(?:[,;.)]|$|et ))`;
const OUTCOME = String.raw`(?<![\p{L}])(?:adoptée?|rejetée?)(?![\p{L}])`;
const COLORED = new RegExp(String.raw`(${GROUP_MARK}|(?<![\p{L}\d-])(?:${GROUP_CODES})(?![\p{L}\d-])|${VOTES}|${OUTCOME})`, "u");
const GROUP = new RegExp(String.raw`^(?:\{\{groupe ([\w-]+)\}\}|(${GROUP_CODES}))$`);

function colorOf(part: string): string | undefined {
    if (/^(?:adopt|rejet)/.test(part)) return scrutinResultatColor(part.startsWith("adopt"));
    return votePositionColor(/pour|contre|abstention/.exec(part)?.[0] ?? null);
}

/** Un texte où les groupes, les voix et les résultats de scrutin prennent la couleur qu'ils ont sur le site. */
export function coloredText(text: string): ReactNode[] {
    // `split` avec un groupe capturant : un morceau sur deux est à colorer.
    return text.split(COLORED).map((part, i) => {
        if (i % 2 === 0) return part;
        const [, marked, plain] = GROUP.exec(part) ?? [];
        const code = marked ?? plain;
        if (code) {
            const { badgeBg, badgeText } = getCanonicalGroupTheme(code);
            return <span key={i} className="assistant-group" style={{ background: badgeBg, color: badgeText }}>{code}</span>;
        }
        return <span key={i} className="assistant-colored" style={{ color: colorOf(part) }}>{part}</span>;
    });
}
