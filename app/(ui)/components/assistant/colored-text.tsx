import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { getCanonicalGroupTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import type { AssistantMentionsDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import { namePattern } from "@/app/domains/assistant/answer-mentions";

/** Les sigles sans autre sens, colorés même sans marque ; « EPR » est aussi un réacteur. Les plus longs en tête. */
const GROUP_CODES = "LFI-NUPES|LFI-NFP|SOC-NUPES|GDR-NUPES|ECOLO-NUPES|UDDPLR|ECOS|LIOT|LFI|GDR|RN";
/** Un groupe désigné par la réponse. */
const GROUP_MARK = String.raw`\{\{groupe [\w-]+\}\}`;
/** Un compte de voix : « 135 pour, », pas « 61,4 % contre 58,5 % » ni « 120 pour le RN ». */
const VOTES = String.raw`(?<![\d,.])\d+ (?:voix )?(?:pour|contre|abstentions?)(?=\s*(?:[,;.)]|$|et ))`;
const OUTCOME = String.raw`(?<![\p{L}])(?:adoptée?|rejetée?)(?![\p{L}])`;
const COLORED = String.raw`${GROUP_MARK}|(?<![\p{L}\d-])(?:${GROUP_CODES})(?![\p{L}\d-])|${VOTES}|${OUTCOME}`;
const GROUP = new RegExp(String.raw`^(?:\{\{groupe ([\w-]+)\}\}|(${GROUP_CODES}))$`);

function colorOf(part: string): string | undefined {
    if (/^(?:adopt|rejet)/.test(part)) return scrutinResultatColor(part.startsWith("adopt"));
    return votePositionColor(/pour|contre|abstention/.exec(part)?.[0] ?? null);
}

/**
 * Un texte où les groupes, les voix et les résultats de scrutin prennent la couleur qu'ils ont sur le site.
 * Les députés et les groupes nommés mènent à leur fiche.
 */
export function coloredText(text: string, { names, groupPages }: AssistantMentionsDTO): ReactNode[] {
    // Le plus long d'abord : un nom peut en contenir un autre.
    const wanted = names.map(({ name }) => name).sort((a, b) => b.length - a.length).map(namePattern);
    const colored = new RegExp(`(${[...wanted, COLORED].join("|")})`, "u");
    // `split` avec un groupe capturant : un morceau sur deux est à colorer.
    return text.split(colored).map((part, i) => {
        if (i % 2 === 0) return part;
        const named = names.find(({ name }) => name === part);
        if (named) {
            const style = { "--assistant-name-color": getCanonicalGroupTheme(named.groupCode).chart } as CSSProperties;
            return <Link key={i} href={named.url} prefetch={false} className="assistant-name" style={style}>{part}</Link>;
        }
        const [, marked, plain] = GROUP.exec(part) ?? [];
        const code = marked ?? plain;
        if (code) {
            const { badgeBg, badgeText } = getCanonicalGroupTheme(code);
            const style = { background: badgeBg, color: badgeText };
            const page = groupPages[code];
            return page
                ? <Link key={i} href={page} prefetch={false} className="assistant-group" style={style}>{code}</Link>
                : <span key={i} className="assistant-group" style={style}>{code}</span>;
        }
        return <span key={i} className="assistant-colored" style={{ color: colorOf(part) }}>{part}</span>;
    });
}
