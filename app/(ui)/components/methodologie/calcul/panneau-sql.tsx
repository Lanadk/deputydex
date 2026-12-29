"use client";

import React from "react";
import { CodeViewerLib } from "lana-ui";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { DEPOT_CALCULS, estFichierDeLApi } from "@/app/domains/datasets/calcul-sql";
import { lignesDuPassage } from "@/app/(ui)/components/methodologie/calcul/balises";
import type { EtapeCalcul } from "@/app/(ui)/components/methodologie/explication.types";

/** Le fichier d'une étape : chargé, surligné d'après ses balises et, s'il est public, relié à GitHub. */
export function PanneauSql({ code, charger, extrait = false }: Readonly<{ code: EtapeCalcul["code"]; charger: (fichier: string) => Promise<string>; extrait?: boolean }>) {
    const { fichier, passage: nom } = code;
    const { data, error, retry } = useAsyncData(() => charger(fichier).then((sql) => ({ fichier, sql })), fichier);
    // La donnée précédente reste en mémoire pendant le chargement : ne jamais l'afficher sous un autre nom.
    const sql = data?.fichier === fichier ? data.sql : null;
    const passage = sql === null ? null : lignesDuPassage(sql, nom);
    // Calculé en TypeScript par deputydex-api, dont le dépôt n'est pas public : pas de lien.
    const deLApi = estFichierDeLApi(fichier);

    return (
        <CodeViewerLib
            code={sql}
            language={deLApi ? "typescript" : "sql"}
            fileName={fichier}
            link={deLApi ? undefined : { href: `${DEPOT_CALCULS}${fichier}`, label: "Ouvrir sur GitHub ↗" }}
            highlight={passage}
            excerpt={extrait}
            notice={passage === null ? "Le passage de cette étape n'est pas balisé dans ce fichier : il est affiché en entier." : undefined}
            error={Boolean(error)}
            onRetry={retry}
        />
    );
}
