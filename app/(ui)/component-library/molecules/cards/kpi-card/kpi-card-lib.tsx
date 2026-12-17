import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export type KpiCardSize = "md" | "sm";

type KpiCardLibProps = {
    className?: string;
    kpiValue: string | number;
    kpiLabel: string;
    size?: KpiCardSize;
}

const VALUE_SIZE_CLASS: Record<KpiCardSize, string> = {
    md: "text-xl font-semibold",
    sm: "text-sm font-semibold",
};

const LABEL_SIZE_CLASS: Record<KpiCardSize, string> = {
    md: "text-sm text-card-muted",
    sm: "text-xs text-card-muted",
};

export const KpiCardLib: React.FC<KpiCardLibProps> = ({ className,
                                                             kpiValue,
                                                             kpiLabel,
                                                             size = "md",
                                                         }) => {
    return (
        <div className={cn("h-full flex flex-col items-center justify-center gap-1 border border-main rounded-lg bg-surface-2 p-4 text-center", className)}>
            <div className={`${VALUE_SIZE_CLASS[size]} break-words`}>{kpiValue}</div>
            <div className={LABEL_SIZE_CLASS[size]}>{kpiLabel}</div>
        </div>
    );
}