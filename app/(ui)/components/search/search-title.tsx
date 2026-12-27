import type { CSSProperties } from "react";
import { SITE_NAME } from "@/app/_shared/seo/seo.config";

/** Les couleurs du drapeau, chacune sur un tiers du nom. */
const FLAG = ["blue", "white", "red"] as const;

/** Le nom du site, lettre par lettre, aux couleurs du drapeau. */
export function SearchTitle() {
    const letters = Array.from(SITE_NAME);
    return (
        <h1 className="search-title" aria-label={SITE_NAME}>
            {letters.map((letter, index) => (
                <span
                    key={index}
                    aria-hidden="true"
                    className={`search-title__letter search-title__letter--${FLAG[Math.floor((index * FLAG.length) / letters.length)]}`}
                    style={{ "--letter": index } as CSSProperties}
                >
                    {letter}
                </span>
            ))}
        </h1>
    );
}
