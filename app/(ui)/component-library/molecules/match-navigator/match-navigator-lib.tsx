"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

export interface MatchNavigatorLibProps {
    /** Zone dont les `<mark>` sont les occurrences à parcourir. */
    targetRef: React.RefObject<HTMLElement | null>;
    /** Mot cherché ; vide : la barre disparaît. */
    query: string;
}

const COURANTE = "is-current-match";
const marksOf = (zone: HTMLElement | null) => Array.from(zone?.querySelectorAll<HTMLElement>("mark") ?? []);

/** Barre fixe en bas de l'écran : nombre d'occurrences et saut de l'une à l'autre. */
export function MatchNavigatorLib({ targetRef, query }: Readonly<MatchNavigatorLibProps>) {
    const labels = useLanaLabels().matchNavigator;
    const [total, setTotal] = useState(0);
    const [position, setPosition] = useState({ query, index: -1 });
    const index = position.query === query ? Math.min(position.index, total - 1) : -1;
    const actif = query.trim() !== "";

    useEffect(() => {
        const zone = targetRef.current;
        if (!zone || !actif) return;
        const compter = () => setTotal(marksOf(zone).length);
        const frame = requestAnimationFrame(compter);
        const observer = new MutationObserver(compter);
        observer.observe(zone, { childList: true, subtree: true });
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            marksOf(zone).forEach((mark) => mark.classList.remove(COURANTE));
        };
    }, [targetRef, query, actif]);

    if (!actif) return null;

    const aller = (pas: 1 | -1) => {
        const marks = marksOf(targetRef.current);
        if (marks.length === 0) return;
        const depart = index < 0 && pas < 0 ? 0 : index;
        const suivant = (depart + pas + marks.length) % marks.length;
        marks.forEach((mark, i) => mark.classList.toggle(COURANTE, i === suivant));
        const calme = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const mark = marks[suivant];
        // Dans un texte replié, c'est son bloc qu'on amène à l'écran.
        (mark?.closest("[data-match-folded]") ?? mark)?.scrollIntoView?.({ block: "center", behavior: calme ? "auto" : "smooth" });
        setPosition({ query, index: suivant });
    };

    return (
        <div className="match-navigator-lib">
            <span className="match-navigator-lib__count" aria-live="polite">
                {index < 0 ? labels.total(total) : labels.position(index + 1, total)}
            </span>
            <button type="button" className="match-navigator-lib__button" aria-label={labels.previous} disabled={total === 0} onClick={() => aller(-1)}>
                <ChevronUp aria-hidden="true" size={20} />
            </button>
            <button type="button" className="match-navigator-lib__button" aria-label={labels.next} disabled={total === 0} onClick={() => aller(1)}>
                <ChevronDown aria-hidden="true" size={20} />
            </button>
        </div>
    );
}
