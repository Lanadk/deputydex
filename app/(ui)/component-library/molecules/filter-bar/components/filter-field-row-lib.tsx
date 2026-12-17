"use client";

import React from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import type { ActiveFieldFilter, FilterField } from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { operatorsFor } from "../filter-bar-lib.operators";

export function FilterFieldRowLib({
                                   field,
                                   active,
                                   onChangeAction,
                                   className = "",
                               }: {
    field: FilterField;
    active: ActiveFieldFilter | undefined;
    onChangeAction: (field: string, value: ActiveFieldFilter | null) => void;
    className?: string;
}) {
    const labels = useLanaLabels();
    const l = labels.filterBar;
    const operators = operatorsFor(field.type, l.operators);
    const currentOperator = active?.operator ?? operators[0]?.value ?? "";
    const currentValue = active?.value ?? "";

    return (
        <div className={`fb-field-row ${className}`}>
            <SpanLib className="fb-field-row__label">{field.label}</SpanLib>

            <div className="fb-field-row__operator">
                <SelectLib
                    value={currentOperator}
                    options={operators.map((op) => ({ value: op.value, label: op.label }))}
                    onChange={(val) => onChangeAction(field.field, { operator: val, value: currentValue })}
                />
            </div>

            <div className="fb-field-row__value">
                {field.type === "enum" ? (
                    <SelectLib
                        value={currentValue}
                        placeholder={labels.common.choose}
                        options={(field.enumValues ?? []).map((v) => ({ value: v, label: v }))}
                        onChange={(val) => onChangeAction(field.field, val === "" ? null : { operator: currentOperator, value: val })}
                    />
                ) : field.type === "select" ? (
                    <SelectLib
                        value={currentValue}
                        placeholder={labels.common.choose}
                        options={field.selectOptions ?? []}
                        onChange={(val) => onChangeAction(field.field, val === "" ? null : { operator: currentOperator, value: val })}
                    />
                ) : field.type === "date" ? (
                    <input
                        type="date"
                        className="input-lib fb-date-input"
                        value={currentValue}
                        onChange={(e) => onChangeAction(field.field, e.target.value === "" ? null : { operator: currentOperator, value: e.target.value })}
                    />
                ) : (
                    <InputLib
                        value={currentValue}
                        placeholder={l.valuePlaceholder}
                        onChange={(val) => onChangeAction(field.field, val === "" ? null : { operator: currentOperator, value: val })}
                    />
                )}
            </div>

            <div className="fb-field-row__remove">
                <SpanLib
                    onClick={() => onChangeAction(field.field, null)}
                    ariaLabel={l.removeFilter(field.label)}
                >
                    ×
                </SpanLib>
            </div>
        </div>
    );
}