# Découpe des fichiers par plages de lignes, sans que le code passe par le modèle.
# Usage : powershell -File split-sections.ps1 -Plan <plan.json>
# plan.json :
# [
#   { "target": "app/.../sections/activite/presence.sections.ts",
#     "header": "import ...\n\nconst CARDS = {",          (texte écrit avant les plages, optionnel)
#     "parts": [ { "src": "app/.../registry.tsx", "from": 40, "to": 62 },
#                { "text": "} satisfies Record<string, RegistryEntry<CardConfig>>;\n" },
#                { "src": "app/.../config.ts", "from": 120, "to": 210 } ],
#     "footer": "" }                                        (optionnel)
# ]
# Les numéros de ligne sont ceux de grep -n / Read (1-based, bornes incluses) et
# se réfèrent aux fichiers sources tels qu'ils sont AVANT l'exécution.
param([Parameter(Mandatory)][string]$Plan)
$ErrorActionPreference = 'Stop'
$enc = New-Object Text.UTF8Encoding $false
$items = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Plan).Path) | ConvertFrom-Json
$cache = @{}
function Get-SourceLines([string]$src) {
    if (-not $cache.ContainsKey($src)) { $cache[$src] = [IO.File]::ReadAllLines((Resolve-Path -LiteralPath $src).Path) }
    return $cache[$src]
}
# Toutes les sources sont lues avant toute écriture : une cible peut écraser une source.
foreach ($it in $items) { foreach ($p in $it.parts) { if ($p.src) { $null = Get-SourceLines $p.src } } }
foreach ($it in $items) {
    $out = New-Object System.Text.StringBuilder
    if ($it.header) { [void]$out.Append($it.header.TrimEnd("`n") + "`n") }
    foreach ($p in $it.parts) {
        if ($p.src) {
            $lines = Get-SourceLines $p.src
            if ($p.from -lt 1 -or $p.to -gt $lines.Length -or $p.from -gt $p.to) { throw "Plage invalide $($p.src):$($p.from)-$($p.to) (fichier de $($lines.Length) lignes)" }
            for ($i = $p.from - 1; $i -le $p.to - 1; $i++) { [void]$out.Append($lines[$i] + "`n") }
        } elseif ($null -ne $p.text) { [void]$out.Append($p.text.TrimEnd("`n") + "`n") }
    }
    if ($it.footer) { [void]$out.Append($it.footer.TrimEnd("`n") + "`n") }
    $dir = Split-Path -Parent $it.target
    if ($dir -and -not (Test-Path -LiteralPath $dir)) { $null = New-Item -ItemType Directory -Force -Path $dir }
    $full = if ([IO.Path]::IsPathRooted($it.target)) { $it.target } else { [IO.Path]::Combine((Get-Location).Path, $it.target) }
    [IO.File]::WriteAllText($full, $out.ToString(), $enc)
    "écrit : $($it.target)"
}
