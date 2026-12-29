import React from "react";

const VERIFIER = [
    { href: "https://github.com/Deputydex/deputydex-etl", titre: "Le code des calculs" },
    { href: "https://github.com/Deputydex/deputydex-etl/blob/master/src/workflow/aggregat/VALIDATION.md", titre: "Les vérifications passées" },
    { href: "/data-sources", titre: "Les données sources" },
    { href: "https://github.com/Deputydex/deputydex-app-web/issues/new", titre: "Signaler une erreur" },
];

export function Verifier() {
    return (
        <section aria-labelledby="methodologie-verifier" className="flex flex-col gap-4 border-t border-main pt-10">
            <h2 id="methodologie-verifier" className="text-xl font-bold">Vérifier par vous-même</h2>
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {VERIFIER.map((lien) => (
                    <li key={lien.href}>
                        <a href={lien.href} target={lien.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                            {lien.titre} →
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
