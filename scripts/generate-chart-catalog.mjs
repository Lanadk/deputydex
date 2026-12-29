// Écrit le catalogue des graphiques de la recherche. Jest sait lire les configs
// des pages (alias, JSX, CSS) : le test de fraîcheur fait l'écriture. La recherche
// étant dans deputydex-api, le catalogue y est recopié si le dépôt est à côté.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const jest = createRequire(import.meta.url).resolve("jest/bin/jest");
const { status } = spawnSync(process.execPath, [jest, "search/chart-catalog.test"], {
    stdio: "inherit",
    env: { ...process.env, UPDATE_CHART_CATALOG: "1" },
});
const COPIE = "../deputydex-api/src/domains/search/references/chart-catalog.ts";
if (status === 0 && existsSync(COPIE)) {
    const catalogue = readFileSync("app/domains/search/references/chart-catalog.ts", "utf8").replaceAll("\r\n", "\n");
    writeFileSync(COPIE, catalogue.replace("`npm run catalogue` :", "`npm run catalogue` dans deputydex-front, puis copié ici :"));
}
process.exit(status ?? 1);
