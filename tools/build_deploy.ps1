# Build the clean deploy package: dist/ + 99du-website.zip
# Excludes the plaintext inner list, tools/, .git/, docs/, README.
# NOTE: keep this file ASCII-only. Windows PowerShell 5.1 mis-reads
#       UTF-8 (no BOM) .ps1 files and chokes on non-ASCII paths.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$dist = "dist"
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item $dist -ItemType Directory | Out-Null

# all *.html at root
Get-ChildItem -File -Filter *.html | Copy-Item -Destination $dist
# static dirs
Copy-Item css, js, assets -Destination $dist -Recurse
# data: only .js files (inner.example.json is plaintext -> excluded)
New-Item "$dist\data" -ItemType Directory | Out-Null
Copy-Item data\*.js -Destination "$dist\data"
# root meta
Copy-Item robots.txt, sitemap.xml, .nojekyll -Destination $dist

# hard safety check
if (Test-Path "$dist\data\inner.example.json") {
  throw "FAIL: plaintext inner.example.json leaked into dist"
}

$zip = "99du-website.zip"
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path "$dist\*" -DestinationPath $zip -Force

$count = (Get-ChildItem $dist -Recurse -File).Count
Write-Host "DONE. dist/ rebuilt with $count files."
Get-Item $zip | Select-Object Name, @{n='KB';e={[math]::Round($_.Length/1KB,1)}} | Format-Table -AutoSize
