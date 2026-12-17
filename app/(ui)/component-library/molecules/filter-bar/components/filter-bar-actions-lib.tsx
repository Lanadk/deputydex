"use client";

import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { ApplyMode } from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

interface FilterBarActionsProps {
    applyMode: ApplyMode;
    hasPendingChanges: boolean;

    onApply: () => void;
    onReset: () => void;

    applyLabel?: string;
    resetLabel?: string;
}

export const FilterBarActionsLib: React.FC<FilterBarActionsProps> = ({
                                                                      applyMode,
                                                                      hasPendingChanges,
                                                                      onApply,
                                                                      onReset,
                                                                      applyLabel,
                                                                      resetLabel,
                                                                  }) => {
    const labels = useLanaLabels();
    applyLabel ??= labels.common.apply;
    resetLabel ??= labels.common.reset;
    return (
        <div className="fb-actions">
            <ButtonLib
                text={applyLabel}
                size="small"
                variant="primary"
                onClick={onApply}
                type="button"
                disabled={applyMode === "manual" ? !hasPendingChanges : false}
            />

            <ButtonLib
                text={resetLabel}
                size="small"
                variant="tertiary"
                onClick={onReset}
                type="button"
            />

            {applyMode === "manual" && (
                <SpanLib className="fb-actions__hint">
                    {hasPendingChanges ? labels.filterBar.pendingChanges : " "}
                </SpanLib>
            )}
        </div>
    );
};