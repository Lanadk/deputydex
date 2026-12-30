"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { cleDuBloc, liaisonDe, requeteDuSujet } from "@/app/(ui)/components/methodologie/liaison";
import { LienComprendre, LienMethodologie } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";

/**
 * L'icône de méthodologie d'un bloc de page, à placer dans sa cellule (positionnée
 * `relative`) : le lien déclaré sur le bloc (`comprendre`), sinon celui que la
 * liste des méthodologies donne à cet emplacement. `null` s'il n'y en a pas.
 */
export function useLienDuBloc(blocId: string, comprendre?: GraphiqueId): React.ReactNode {
    const chemin = usePathname();
    const cle = cleDuBloc(chemin, blocId);
    if (!METHODOLOGIE_VISIBLE || (!comprendre && !(cle && liaisonDe(cle)))) return null;

    const requete = requeteDuSujet(chemin);
    return (
        <div className="absolute right-3 top-3 z-10">
            {comprendre ? <LienComprendre id={comprendre} requete={requete} /> : <LienMethodologie cle={cle!} requete={requete} />}
        </div>
    );
}
