import Link from "next/link";
import type { CSSProperties } from "react";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { getCanonicalGroupTheme, getGroupCardTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { formatNombreFr } from "@/app/_shared/utils/number";
import type { AssistantFigureDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

const DEFAULT_COLOR = getCanonicalGroupTheme(null).chart;

/** La couleur du groupe que nomme le libellé, par son sigle ou son nom ; sinon celle du site. */
function accentOf(label: string): string {
    const color = [label, ...label.split(" · ")].flatMap((name) => [getCanonicalGroupTheme(name), getGroupCardTheme(name)]).map(({ chart }) => chart).find((chart) => chart !== DEFAULT_COLOR);
    return color ?? "var(--lana-accent)";
}

function valueOf({ value, unit }: AssistantFigureDTO): string {
    const shown = typeof value === "number" ? formatNombreFr(value, { max: 2 }) : value;
    return unit ? `${shown} ${unit}` : shown;
}

/** Les chiffres clés d'une réponse, relus dans les statistiques du site. */
export function AnswerFigures({ figures }: Readonly<{ figures: AssistantFigureDTO[] }>) {
    if (figures.length === 0) return null;
    return (
        <ul className="assistant-figures" aria-label="Chiffres clés">
            {figures.map((figure) => (
                <li key={`${figure.title}|${figure.label}`}>
                    <Link href={figure.url} className="assistant-figure" style={{ "--assistant-figure-color": accentOf(figure.label) } as CSSProperties}>
                        <KpiCardLib kpiValue={valueOf(figure)} kpiLabel={[...new Set([figure.label, figure.title, figure.period])].filter(Boolean).join(" · ")} />
                    </Link>
                </li>
            ))}
        </ul>
    );
}
