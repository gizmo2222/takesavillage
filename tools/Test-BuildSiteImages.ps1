<#
.SYNOPSIS
Tests Build-SiteImages.ps1 on a scratch copy of the files it reads.

.DESCRIPTION
Copies favicon.svg, logo.png, the card's gallery photo and tools\share into a temporary folder, checks
that -WhatIf writes nothing, then runs the script and checks every output exists at the right size.
Needs Chrome or Edge, Python with Pillow, and the internet (Google fonts). Exits 1 on any failure.

.PARAMETER Repo
The site folder to copy from. Defaults to the folder above this script.

.EXAMPLE
.\tools\Test-BuildSiteImages.ps1
#>
[CmdletBinding()]
param([string]$Repo = (Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference = 'Stop'

$scratch = Join-Path ([IO.Path]::GetTempPath()) ("test-site-images-" + [guid]::NewGuid().ToString('N'))
$failed = 0
function Assert-That([bool]$Ok, [string]$What) {
    if ($Ok) { "ok    $What" } else { "FAIL  $What"; $script:failed++ }
}
try {
    New-Item -ItemType Directory -Force "$scratch\gallery", "$scratch\tools" | Out-Null
    Copy-Item -LiteralPath "$Repo\favicon.svg", "$Repo\logo.png" -Destination $scratch
    Copy-Item -LiteralPath "$Repo\gallery\gallery (6).jpg" -Destination "$scratch\gallery"
    Copy-Item -LiteralPath "$Repo\tools\share" -Destination "$scratch\tools" -Recurse
    $script = Join-Path $Repo 'tools\Build-SiteImages.ps1'
    $outputs = @{ 'og-image.jpg' = '1200x630'; 'apple-touch-icon.png' = '180x180'; 'icon-192.png' = '192x192';
                  'icon-512.png' = '512x512'; 'favicon.ico' = '48x48' }

    & $script -Repo $scratch -WhatIf | Out-Null
    Assert-That (-not ($outputs.Keys | Where-Object { Test-Path -LiteralPath "$scratch\$_" })) '-WhatIf writes nothing'

    & $script -Repo $scratch | Out-Null
    foreach ($name in $outputs.Keys) {
        $path = "$scratch\$name"
        if (-not (Test-Path -LiteralPath $path)) { Assert-That $false "$name exists"; continue }
        $size = & python -c "import sys; from PIL import Image; im=Image.open(sys.argv[1]); print('%dx%d' % im.size)" $path
        Assert-That ($size -eq $outputs[$name]) "$name is $($outputs[$name]) (got $size)"
    }

    & $script -Repo $scratch | Out-Null
    Assert-That (Test-Path -LiteralPath "$scratch\og-image.jpg") 'safe to re-run'
}
finally {
    Remove-Item -Recurse -Force -LiteralPath $scratch -ErrorAction SilentlyContinue
}
if ($failed) { "$failed check(s) failed"; exit 1 }
'all checks passed'
