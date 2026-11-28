# Audit Lighthouse du site local (performance, accessibilité, bonnes pratiques, SEO).
# Usage : powershell -File scripts\audit.ps1 [url] [sortie.json]
param([string]$Url = "http://localhost:4173", [string]$Out = "$env:TEMP\lighthouse.json")
$chrome = Get-ChildItem "$env:LOCALAPPDATA\ms-playwright\chromium-*\chrome-win*\chrome.exe" -ErrorAction SilentlyContinue | Select -First 1
if (-not $chrome) { $chrome = Get-Item "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe" }
$env:CHROME_PATH = $chrome.FullName
npx -y lighthouse@12 $Url --quiet --chrome-flags="--headless=new --no-sandbox" `
  "--only-categories=performance,accessibility,best-practices,seo" --output=json --output-path=$Out 2>&1 | Out-Null
if (-not (Test-Path $Out)) { "Lighthouse n'a rien produit"; exit 1 }
$r = Get-Content $Out -Raw -Encoding utf8 | ConvertFrom-Json
"navigateur : " + $chrome.Name
foreach ($k in "performance","accessibility","best-practices","seo") { "{0,-15} {1}" -f $k, [int]($r.categories.$k.score * 100) }
"--- à corriger"
$r.audits.PSObject.Properties | ? { $_.Value.score -ne $null -and $_.Value.score -lt 0.9 -and $_.Value.scoreDisplayMode -in 'binary','numeric','metricSavings' } |
  % { "  x {0} {1}" -f $_.Name, $_.Value.displayValue }
