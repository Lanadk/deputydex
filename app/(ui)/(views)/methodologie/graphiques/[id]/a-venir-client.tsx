"use client";

import React from "react";
import Link from "next/link";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
import { trouverAVenir } from "@/app/(ui)/components/methodologie/a-venir";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import { PARTIES } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/navigation-graphique";

/** La page d'une méthodologie pas encore écrite : son nom, et la forme qu'elle prendra. */
export default function AVenirClient({ id }: Readonly<{ id: string }>) {
    const methodologie = trouverAVenir(id);
    if (!methodologie) return null;
    const theme = METHODOLOGIE_THEMES.find((t) => t.id === methodologie.theme)!;

    return (
        <BaseLayout>
            <article className="mx-auto flex max-w-3xl flex-col gap-8">
                <Link href={`/methodologie#${theme.id}`} className="self-start text-sm font-medium text-accent hover:underline">← Méthodologie</Link>

                <header className="flex flex-col gap-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">{theme.title} · {methodologie.lieu}</p>
                    <h1 className="text-2xl font-bold leading-tight sm:text-4xl">{methodologie.titre}</h1>
                </header>

                <ComingSoonLib>
                    <div className="flex flex-col gap-4">
                        {PARTIES.map((partie) => (
                            <div key={partie.id} className="flex flex-col gap-3 rounded-lg border border-main bg-surface-2 p-5">
                                <span className="font-semibold">{partie.titre}</span>
                                <span className="h-3 w-3/4 rounded bg-surface-3" />
                                <span className="h-3 w-1/2 rounded bg-surface-3" />
                            </div>
                        ))}
                    </div>
                </ComingSoonLib>
            </article>
        </BaseLayout>
    );
}
