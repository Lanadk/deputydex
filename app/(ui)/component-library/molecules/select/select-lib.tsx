"use client";

import React from 'react';
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectLibProps {
  /** Label optionnel affiché au-dessus du select */
  label?: string;
  /** Liste des options */
  options: SelectOption[];
  /** Valeur sélectionnée */
  value: string;
  /** Callback lors du changement de valeur */
  onChange: (value: string) => void;
  /** Nom accessible quand aucun label n'est affiché. */
  ariaLabel?: string;
  /** Placeholder (première option désactivée) ; vide, l'option n'existe pas. */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required field */
  required?: boolean;
  className?: string;
}

export const SelectLib: React.FC<SelectLibProps> = ({
                                                      label,
                                                      ariaLabel,
                                                      options,
                                                      value,
                                                      onChange,
                                                      placeholder,
                                                      disabled = false,
                                                      required = false,
                                                      className,
                                                    }) => {
  const labels = useLanaLabels().select;
  placeholder ??= labels.placeholder;
  return (
      <div className={cn("select-wrapper", className)}>
        {label && (
            <label className="select-label">
              {label}
              {required && <span className="select-required">*</span>}
            </label>
        )}
        <select
            aria-label={ariaLabel}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            required={required}
            className="select-lib"
        >
          {placeholder !== "" && (
              <option value="" disabled>
                {placeholder}
              </option>
          )}
          {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
          ))}
        </select>
      </div>
  );
};