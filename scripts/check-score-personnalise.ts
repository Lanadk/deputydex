/**
 * Vérifie que le calcul TypeScript du score personnalisé
 * (`domains/deputes/score-personnalise.ts`, `domains/groupes/score-personnalise.ts`)
 * redonne, avec les poids par défaut de `ref_score_themes`, exactement les
 * vues `agg_deputes_score` et `agg_groupes_score` de deputydex-data.
 * À relancer quand la règle change d'un côté ou de l'autre.
 *
 *   npx tsx scripts/check-score-personnalise.ts
 *
 * Lit la base de `DB_URL` (`.env.local`). Code de sortie 1 au moindre écart.
 */
import { config } from "dotenv";
import { existsSync } from "node:fs";
import { Pool } from "pg";
import { calculerScoresDeputes, PercentileTheme, PoidsThemes } from "@/app/domains/deputes/score-personnalise";
import { calculerScoresGroupes } from "@/app/domains/groupes/score-personnalise";

if (existsSync(".env.local")) config({ path: ".env.local" });

type LigneDepute = { legislature: number; acteur_uid: string; poids_classes: number; moyenne: number | null; score: number | null; rang: number | null; effectif: number | null };
type LigneGroupe = { legislature: number; groupe_uid: string; score: number | null; rang: number | null; effectif: number | null; nb_deputes: number };
type LignePercentile = { legislature: number; acteur_uid: string; groupe_uid: string | null; theme: string; percentile: number | null };

const MAX_ECARTS_AFFICHES = 10;

async function main(): Promise<number> {
    const pool = new Pool({ connectionString: process.env.DB_URL });
    try {
        const [poidsRef, percentiles, vueDeputes, vueGroupes, groupesReferences] = await Promise.all([
            pool.query<{ theme: string; poids: number }>(`SELECT theme, poids::float8 AS poids FROM ref_score_themes WHERE poids > 0`),
            pool.query<LignePercentile>(`SELECT legislature, acteur_uid, groupe_uid, theme, percentile::float8 AS percentile FROM agg_deputes_score_themes`),
            pool.query<LigneDepute>(`SELECT legislature, acteur_uid, poids_classes::float8 AS poids_classes, moyenne::float8 AS moyenne, score, rang, effectif FROM agg_deputes_score`),
            pool.query<LigneGroupe>(`SELECT legislature, groupe_uid, score, rang, effectif, nb_deputes FROM agg_groupes_score`),
            pool.query<{ legislature: number; groupe_uid: string }>(
                `SELECT groupe_legislature AS legislature, groupe_id AS groupe_uid FROM ref_groupes WHERE code <> 'TBD' AND code NOT LIKE 'NI%'`
            ),
        ]);

        const poids: PoidsThemes = Object.fromEntries(poidsRef.rows.map((r) => [r.theme, r.poids]));
        const referencesParLegislature = new Set(groupesReferences.rows.map((r) => `${r.legislature}|${r.groupe_uid}`));
        const legislatures = [...new Set(percentiles.rows.map((r) => r.legislature))].sort((a, b) => a - b);
        const ecarts: string[] = [];

        for (const legislature of legislatures) {
            const entree: PercentileTheme[] = percentiles.rows
                .filter((r) => r.legislature === legislature)
                .map((r) => ({ acteurUid: r.acteur_uid, groupeUid: r.groupe_uid, theme: r.theme, percentile: r.percentile }));
            const deputes = calculerScoresDeputes(entree, poids);
            const attendusDeputes = new Map(vueDeputes.rows.filter((r) => r.legislature === legislature).map((r) => [r.acteur_uid, r]));

            if (deputes.length !== attendusDeputes.size) ecarts.push(`L${legislature} : ${deputes.length} députés calculés, ${attendusDeputes.size} dans la vue`);
            for (const d of deputes) {
                const v = attendusDeputes.get(d.acteurUid);
                const moyenneOk = v !== undefined && (v.moyenne === null ? d.moyenne === null : d.moyenne !== null && Math.abs(v.moyenne - d.moyenne) < 1e-9);
                if (!v || !moyenneOk || v.poids_classes !== d.poidsClasses || v.score !== d.score || v.rang !== d.rang || v.effectif !== d.effectif) {
                    ecarts.push(`L${legislature} député ${d.acteurUid} : calculé ${JSON.stringify(d)}, vue ${JSON.stringify(v ?? null)}`);
                }
            }

            const membres = deputes.filter((d) => d.groupeUid !== null && referencesParLegislature.has(`${legislature}|${d.groupeUid}`));
            const groupes = calculerScoresGroupes(membres);
            const attendusGroupes = new Map(vueGroupes.rows.filter((r) => r.legislature === legislature).map((r) => [r.groupe_uid, r]));

            if (groupes.length !== attendusGroupes.size) ecarts.push(`L${legislature} : ${groupes.length} groupes calculés, ${attendusGroupes.size} dans la vue`);
            for (const g of groupes) {
                const v = attendusGroupes.get(g.groupeUid);
                if (!v || v.score !== g.score || v.rang !== g.rang || v.effectif !== g.effectif || v.nb_deputes !== g.nbDeputes) {
                    ecarts.push(`L${legislature} groupe ${g.groupeUid} : calculé ${JSON.stringify(g)}, vue ${JSON.stringify(v ?? null)}`);
                }
            }

            console.log(`L${legislature} : ${deputes.length} députés, ${groupes.length} groupes comparés`);
        }

        if (ecarts.length === 0) {
            console.log("OK : calcul TypeScript identique aux vues.");
            return 0;
        }
        console.error(`${ecarts.length} écart(s) :`);
        for (const e of ecarts.slice(0, MAX_ECARTS_AFFICHES)) console.error(`  ${e}`);
        return 1;
    } finally {
        await pool.end();
    }
}

main().then((code) => process.exit(code), (error: unknown) => {
    console.error(error);
    process.exit(1);
});
