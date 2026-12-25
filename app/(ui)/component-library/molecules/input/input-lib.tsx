import React from 'react';
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface InputLibProps {
    className?: string;
  /** Label optionnel affiché au-dessus de l'input */
  label?: string;
  /** Placeholder de l'input */
  placeholder?: string;
  /** Valeur de l'input */
  value: string;
  /** Callback lors du changement de valeur */
  onChange: (value: string) => void;
  /** `search` : clavier et bouton d'effacement de recherche. */
  type?: 'text' | 'search';
  /** Nom accessible quand aucun label n'est affiché. */
  ariaLabel?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required field */
  required?: boolean;
}

export const InputLib: React.FC<InputLibProps> = ({ className,
                                                    label,
                                                    placeholder = '',
                                                    value,
                                                    type = 'text',
                                                    ariaLabel,
                                                    onChange,
                                                    disabled = false,
                                                    required = false
                                                  }) => {
  return (
      <div className={cn("input-wrapper", className)}>
        {label && (
            <label className="input-label">
              {label}
              {required && <span className="input-required">*</span>}
            </label>
        )}
        <input
            type={type}
            aria-label={ariaLabel}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className="input-lib"
        />
      </div>
  );
};