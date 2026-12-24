import React from "react";
import Link from "next/link";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";

export const cheminGraphique = (id: GraphiqueId) => `/methodologie/graphiques/${id}`;

export function LienComprendre({ id }: Readonly<{ id: GraphiqueId }>) {
    return (
        <Link href={cheminGraphique(id)} prefetch={false} className="self-start text-sm font-medium text-accent hover:underline">
            Comprendre ce graphique →
        </Link>
    );
}
