import React from "react";
import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { liaisonDe } from "@/app/(ui)/components/methodologie/liaison";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";

export const cheminGraphique = (id: GraphiqueId) => `/methodologie/graphiques/${id}`;

/** L'icône de la méthodologie, dans le coin d'une carte : en couleur si la page est écrite, grisée sinon. */
export function IconeMethodologie({ href, ecrite = false }: Readonly<{ href: string; ecrite?: boolean }>) {
    if (!METHODOLOGIE_VISIBLE) return null;
    const libelle = ecrite ? "Comprendre ce graphique" : "Méthodologie : bientôt";
    return (
        <Link href={href} prefetch={false} aria-label={libelle} title={libelle}
              className={`inline-flex shrink-0 rounded p-1 hover:bg-surface-1 hover:text-accent ${ecrite ? "text-accent" : "text-subtitle-accent opacity-50 hover:opacity-100"}`}>
            <BookOpenCheck size={18} aria-hidden="true" />
        </Link>
    );
}

export function LienAVenir({ id }: Readonly<{ id: string }>) {
    return <IconeMethodologie href={`/methodologie/graphiques/${id}`} />;
}

/** `requete` : le sujet consulté, voir `requeteDuSujet`. */
export function LienComprendre({ id, requete = "" }: Readonly<{ id: GraphiqueId; requete?: string }>) {
    return <IconeMethodologie href={`${cheminGraphique(id)}${requete}`} ecrite />;
}

/** Le lien d'un emplacement désigné par sa clé (voir `a-venir.ts`) ; rien s'il n'en a pas. */
export function LienMethodologie({ cle, requete }: Readonly<{ cle: string; requete?: string }>) {
    const liaison = liaisonDe(cle);
    if (!liaison) return null;
    return liaison.ecrite ? <LienComprendre id={liaison.id} requete={requete} /> : <LienAVenir id={liaison.id} />;
}
