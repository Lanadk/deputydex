# Vérifie qu'aucune ligne de code n'a été perdue pendant une migration.
# Compare les fichiers d'une révision git (par défaut main) aux fichiers actuels d'un dossier :
# affiche chaque ligne significative de l'ancien code absente (ou moins présente) du nouveau.
# Usage : powershell -File check-lines.ps1 -Page "app/(ui)/(views)/(db)/deputes/[uid]" [-Rev main] [-Old config.ts,registry.tsx]
# Sortie vide = rien de perdu. Les lignes listées doivent toutes être de la structure
# retirée volontairement (ancien tableau SECTIONS, export du registry, import supprimé…).
param(
    [Parameter(Mandatory)][string]$Page,
    [string]$Rev = 'main',
    [string[]]$Old = @('config.ts', 'registry.ts', 'registry.tsx')
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
function Test-Significant([string]$l) { $t = $l.Trim(); return $t.Length -ge 4 -and $t -notmatch '^[\]\)\}\[\(\{,;: ]+$' -and $t -notmatch '^(import |\} from |//)' }
$want = @{}
foreach ($f in $Old) {
    $content = git show "${Rev}:$Page/$f" 2>$null
    if ($LASTEXITCODE -ne 0) { continue }
    foreach ($l in $content) { if (Test-Significant $l) { $k = $l.Trim(); $want[$k] = 1 + [int]$want[$k] } }
}
$have = @{}
$files = Get-ChildItem -LiteralPath $Page -Recurse -File -Include *.ts, *.tsx
foreach ($f in $files) { foreach ($l in [IO.File]::ReadAllLines($f.FullName)) { if (Test-Significant $l) { $k = $l.Trim(); $have[$k] = 1 + [int]$have[$k] } } }
$missing = 0
foreach ($k in $want.Keys) { $d = $want[$k] - [int]$have[$k]; if ($d -gt 0) { $missing++; "manque x$d : $k" } }
if ($missing -eq 0) { "OK : toutes les lignes de $($Old -join ', ') ($Rev) sont présentes dans $Page." }
