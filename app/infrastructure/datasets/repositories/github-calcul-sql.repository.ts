import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { estFichierDuSite, type CalculSqlFile } from "@/app/domains/datasets/calcul-sql";
import type { ICalculSqlRepository } from "@/app/domains/datasets/repositories/ICalculSqlRepository";

const BASE_DATA = "https://raw.githubusercontent.com/Lanadk/deputydex-data/master/src/sql/scripts/";
const BASE_SITE = "https://raw.githubusercontent.com/Lanadk/deputydex/main/";

/** En local, pour relire du code pas encore publié : le dossier qui le contient. */
function dossierLocal(fichier: CalculSqlFile): string | undefined {
    if (process.env.NODE_ENV === "production") return undefined;
    // `process.cwd()` : la racine de ce dépôt ; l'autre variable : `src/sql/scripts` d'un clone de `deputydex-data`.
    return estFichierDuSite(fichier) ? process.cwd() : process.env.CALCUL_SQL_DIR;
}

export const githubCalculSqlRepository: ICalculSqlRepository = {
    async getSql(fichier) {
        const dossier = dossierLocal(fichier as CalculSqlFile);
        if (dossier) return readFile(path.join(/*turbopackIgnore: true*/ dossier, fichier), "utf-8");
        const response = await fetch(`${estFichierDuSite(fichier as CalculSqlFile) ? BASE_SITE : BASE_DATA}${fichier}`, { next: { revalidate: 3600 } });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("Failed to fetch calcul SQL", { cause: response.status });
        return response.text();
    },
};
