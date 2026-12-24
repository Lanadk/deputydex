"use client";

import React from "react";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";

const LIENS = [
    { href: "https://github.com/Lanadk/deputydex-data", titre: "Le code des calculs", texte: "Le dépôt qui télécharge les données et calcule chaque chiffre." },
    { href: "https://github.com/Lanadk/deputydex-data/blob/master/src/workflow/aggregat/VALIDATION.md", titre: "Comment les calculs sont vérifiés", texte: "Les contrôles passés par les calculs, avec leurs dates." },
    { href: "/data-sources", titre: "Les données sources", texte: "D'où viennent les données et quand elles ont été mises à jour." },
    { href: "https://github.com/Lanadk/deputydex/issues/new", titre: "Signaler une erreur", texte: "Un chiffre vous paraît faux ? Ouvrez un signalement sur GitHub." },
];

export function CoinAudit() {
    return (
        <section aria-labelledby="methodologie-audit" className="flex flex-col gap-3">
            <h2 id="methodologie-audit" className="text-lg font-semibold">Vérifier par vous-même</h2>
            <div className="grid gap-3 sm:grid-cols-2">
                {LIENS.map((lien) => <LinkCardLib key={lien.href} href={lien.href} title={lien.titre} description={lien.texte} />)}
            </div>
        </section>
    );
}
