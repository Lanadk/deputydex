"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { InputControlLib } from "lana-ui";
import { normalizeForSearch } from "@/app/_shared/utils/string";

/** Au-delà, la liste se parcourt mal : la saisie l'affine. */
const MAX_VISIBLE = 50;

type Option = { value: string; label: string };

/** Les options qui contiennent tous les mots saisis, dans leur ordre d'origine. */
export function matchOptions(options: Option[], query: string): Option[] {
    const words = normalizeForSearch(query).split(" ").filter(Boolean);
    return options.filter(({ label }) => {
        const text = normalizeForSearch(label);
        return words.every((word) => text.includes(word));
    });
}

/**
 * Liste déroulante où l'on tape pour chercher (modèle « combobox » de l'ARIA).
 * `options` ne contient pas le choix « tout » : `allLabel` le nomme et vaut "".
 */
export function SearchableSelect({ label, allLabel, options, value, onChange }: Readonly<{
    label: string;
    allLabel: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
}>) {
    const id = useId();
    const activeRef = useRef<HTMLLIElement>(null);
    // null : liste fermée, le champ montre le choix en cours.
    const [query, setQuery] = useState<string | null>(null);
    const [active, setActive] = useState(0);

    const isOpen = query !== null;
    const selectedLabel = options.find((option) => option.value === value)?.label ?? "";
    const matches = matchOptions(options, query ?? "");
    const visible = [...(query ? [] : [{ value: "", label: allLabel }]), ...matches.slice(0, MAX_VISIBLE)];

    useEffect(() => {
        if (isOpen) activeRef.current?.scrollIntoView({ block: "nearest" });
    }, [isOpen, active]);

    const search = (text: string) => {
        setQuery(text);
        setActive(0);
    };
    const close = () => setQuery(null);
    const choose = (option: Option | undefined) => {
        if (!option) return;
        onChange(option.value);
        close();
    };
    const onKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!isOpen) return search("");
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive(Math.min(Math.max(active + step, 0), Math.max(visible.length - 1, 0)));
        } else if (event.key === "Enter" && isOpen) {
            event.preventDefault();
            choose(visible[active]);
        } else if (event.key === "Escape" && isOpen) {
            // Ferme la liste, pas le panneau de filtres qui la contient.
            event.stopPropagation();
            close();
        }
    };

    return (
        <div className="searchable-select form-field">
            <label htmlFor={id} className="form-field__label">{label}</label>
            <InputControlLib
                id={id}
                className="input-lib w-full"
                role="combobox"
                autoComplete="off"
                aria-expanded={isOpen}
                aria-controls={`${id}-list`}
                aria-autocomplete="list"
                aria-activedescendant={isOpen && visible[active] ? `${id}-${active}` : undefined}
                placeholder={isOpen && selectedLabel ? selectedLabel : allLabel}
                title={selectedLabel || undefined}
                value={query ?? selectedLabel}
                onChange={(event) => search(event.target.value)}
                onClick={() => !isOpen && search("")}
                onKeyDown={onKeyDown}
                onBlur={close}
            />
            {isOpen && (
                <div className="searchable-select__popup">
                    <ul id={`${id}-list`} role="listbox" aria-label={label}>
                        {visible.map((option, index) => (
                            <li
                                key={option.value}
                                id={`${id}-${index}`}
                                ref={index === active ? activeRef : undefined}
                                role="option"
                                aria-selected={option.value === value}
                                className={`searchable-select__option${index === active ? " searchable-select__option--active" : ""}`}
                                // Garde le focus dans le champ : sans quoi la liste se ferme avant le clic.
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => choose(option)}
                            >
                                {option.label}
                            </li>
                        ))}
                    </ul>
                    {matches.length === 0 && <p className="searchable-select__note" role="status">Aucun résultat</p>}
                    {matches.length > MAX_VISIBLE && (
                        <p className="searchable-select__note">{matches.length - MAX_VISIBLE} de plus : tape quelques lettres pour affiner.</p>
                    )}
                </div>
            )}
        </div>
    );
}
