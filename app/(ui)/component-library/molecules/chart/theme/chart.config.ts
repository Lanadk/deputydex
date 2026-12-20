export const axisTextColor = "var(--lana-foreground)";
export const axisLineColor = "var(--lana-border-main)";
export const gridColor = "var(--lana-border-main)";

export const cartesianChartSx = {
    "& .MuiChartsAxis-root .MuiChartsAxis-line": {
        stroke: axisLineColor,
    },

    "& .MuiChartsAxis-root .MuiChartsAxis-tick": {
        stroke: axisLineColor,
    },

    "& .MuiChartsGrid-root .MuiChartsGrid-line": {
        stroke: gridColor,
    },

    "& .MuiChartsAxis-root .MuiChartsAxis-tickLabel": {
        fill: axisTextColor,
    },

    "& .MuiChartsAxis-root .MuiChartsAxis-label": {
        fill: axisTextColor,
    },

    "& .MuiChartsLegend-root": {
        color: axisTextColor,
    },

    "& .MuiChartsLegend-root text": {
        fill: axisTextColor,
    },

    "& .MuiChartsAxisHighlight-root": {
        stroke: axisTextColor,
    },
} as const;

/**
 * Info-bulle des graphiques : rendue dans un portail hors du graphique, sans
 * largeur maximale par défaut, avec des libellés `nowrap`. Un libellé long la
 * faisait déborder de l'écran ; on la borne à la fenêtre et on autorise le retour à la ligne.
 */
export const chartTooltipSlotProps = {
    tooltip: {
        sx: {
            maxWidth: "calc(100vw - 32px)",
            "& .MuiChartsTooltip-paper": {maxWidth: "100%"},
            "& .MuiChartsTooltip-table": {maxWidth: "100%"},
            // `!important` : les styles MUI des cellules (nowrap) sont injectés après les nôtres, à spécificité égale.
            "& .MuiChartsTooltip-table caption, & .MuiChartsTooltip-labelCell": {
                whiteSpace: "normal !important",
                overflowWrap: "anywhere",
            },
        },
    },
} as const;

export const polarChartSx = {
    "& .MuiChartsLegend-root": {
        color: axisTextColor,
    },
    "& .MuiChartsLegend-label": {
        fill: axisTextColor,
        color: axisTextColor,
    },
    "& .MuiChartsLegend-root text": {
        fill: axisTextColor,
    },
    "& .MuiChartsLegend-root .MuiTypography-root": {
        color: axisTextColor,
    },
} as const;