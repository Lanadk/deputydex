"use client";

import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import {ExportFormat} from "@/app/(ui)/component-library/_core/export/export.types";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";


type TableActionsProps = {
    title?: string;

    exportEnabled?: boolean;
    exporting?: boolean;

    onExportAction?: (format: ExportFormat) => void;

    // optionnel: afficher un hint (ex: "Export: tous les résultats filtrés")
    hint?: string;
    className?: string;
};

export const TableExportActions: React.FC<TableActionsProps> = ({
                                                              title,
                                                              exportEnabled = true,
                                                              exporting = false,
                                                              onExportAction,
                                                              hint,
                                                              className,
                                                          }) => {
    const labels = useLanaLabels().table;
    if (!title && !exportEnabled && !hint) return null;

    return (
        <div className={cn("table-actions", className)}>
            <div className="table-actions__left">
                {title && <SpanLib className="table-actions__title">{title}</SpanLib>}
                {hint && <SpanLib className="table-actions__hint">{hint}</SpanLib>}
            </div>

            {exportEnabled && onExportAction && (
                <div className="table-actions__right">
                    <ButtonLib
                        text={exporting ? labels.exporting : labels.exportCsv}
                        size="small"
                        variant="secondary"
                        type="button"
                        onClick={() => onExportAction("csv")}
                    />
                    <ButtonLib
                        text={exporting ? labels.exporting : labels.exportJson}
                        size="small"
                        variant="tertiary"
                        type="button"
                        onClick={() => onExportAction("json")}
                    />
                </div>
            )}
        </div>
    );
};