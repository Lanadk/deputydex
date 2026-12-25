import { useCallback, useEffect, useRef } from "react";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import type { EtapeCalcul } from "@/app/(ui)/components/methodologie/explication.types";

/** Les fichiers des étapes, demandés une fois chacun et d'avance : changer d'étape ne fait pas attendre. */
export function useFichiersSql(etapes: EtapeCalcul[]) {
    const fichiers = useRef(new Map<string, Promise<string>>());

    const charger = useCallback((fichier: string) => {
        const connu = fichiers.current.get(fichier);
        if (connu) return connu;
        const demande = datasetsGateway.getCalculSql(fichier).then((r) => r.sql);
        fichiers.current.set(fichier, demande);
        demande.catch(() => fichiers.current.delete(fichier));
        return demande;
    }, []);

    useEffect(() => {
        // Un échec s'affiche dans le panneau de l'étape, qui redemande le fichier.
        etapes.forEach((e) => charger(e.code.fichier).catch(() => {}));
    }, [etapes, charger]);

    return charger;
}
