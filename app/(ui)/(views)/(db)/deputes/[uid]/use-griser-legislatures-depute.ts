"use client";

import { useEffect } from "react";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { useNotifications } from "@/app/(ui)/component-library/molecules/notification/notification-lib";

/**
 * Un député n'a pas forcément siégé sous toutes les législatures (élu en 17e
 * seulement, par exemple) — appeler l'identité sur une législature où il
 * n'existe pas fait échouer la requête serveur. On grise donc ces législatures
 * dans le sélecteur global, comme pour les groupes (cf. groupe-page-client.tsx).
 */
export function useGriserLegislaturesDepute(uid: string) {
    const { legislatures, setUnavailableLegislatureNumbers } = useLegislature();
    const { notify } = useNotifications();

    useEffect(() => {
        // Liste des législatures pas encore chargée : rien à griser, et la
        // requête serait refaite dès son arrivée.
        if (legislatures.length === 0) return;
        let cancelled = false;

        deputesGateway.getDeputeLegislatures(uid)
            .then(availableNumbers => {
                if (cancelled) return;
                const available = new Set(availableNumbers);
                const unavailable = new Set(
                    legislatures.map(l => l.number).filter(n => !available.has(n))
                );
                setUnavailableLegislatureNumbers(unavailable);
            })
            .catch(() => {
                // Non bloquant : la page s'affiche, seul le grisage du sélecteur manque.
                if (!cancelled) notify({ message: "Les législatures où ce député a siégé n'ont pas pu être vérifiées.", variant: "warning" });
            });

        return () => {
            cancelled = true;
            setUnavailableLegislatureNumbers(new Set());
        };
    }, [uid, legislatures, setUnavailableLegislatureNumbers, notify]);
}
