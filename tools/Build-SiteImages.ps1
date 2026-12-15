<#
.SYNOPSIS
Renders the social share picture (og-image.jpg) and the icon set (favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png).

.DESCRIPTION
Opens tools\share\og-card.html and favicon.svg in headless Chrome (or Edge), takes a 1200x630 and a
512x512 screenshot, then tools\share\finish_images.py (Pillow) writes the five files into the site
folder. Run it after changing the card's words or photo, or favicon.svg; then commit the files.
They already have put lines in the deploy workflow. Needs Python with Pillow, and the internet for the
card's Google fonts. Safe to re-run: every file is rewritten.

.PARAMETER Repo
The site folder. Defaults to the folder above this script.

.PARAMETER Browser
Path of chrome.exe or msedge.exe. Defaults to the first one installed.

.EXAMPLE
.\tools\Build-SiteImages.ps1 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [string]$Repo = (Split-Path -Parent $PSScriptRoot),
    [string]$Browser
)
$ErrorActionPreference = 'Stop'

if (-not $Browser) {
    $Browser = @(
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
    ) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $Browser -or -not (Test-Path -LiteralPath $Browser)) { throw 'No Chrome or Edge found; pass -Browser.' }

$card = Join-Path $Repo 'tools\share\og-card.html'
$svg = Join-Path $Repo 'favicon.svg'
$finish = Join-Path $Repo 'tools\share\finish_images.py'
foreach ($f in $card, $svg, $finish) { if (-not (Test-Path -LiteralPath $f)) { throw "Missing: $f" } }
$outputs = 'og-image.jpg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'

if (-not $PSCmdlet.ShouldProcess($Repo, "Write $($outputs -join ', ')")) { return }

$work = Join-Path ([IO.Path]::GetTempPath()) ("site-images-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $work | Out-Null
try {
    function Invoke-Shot([string]$Url, [string]$Png, [int]$W, [int]$H, [switch]$Clear) {
        $browserArgs = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
            "--user-data-dir=$work\profile", '--virtual-time-budget=8000',
            "--window-size=$W,$H", "--screenshot=$Png")
        if ($Clear) { $browserArgs += '--default-background-color=00000000' }
        $p = Start-Process -FilePath $Browser -ArgumentList ($browserArgs + $Url) -Wait -PassThru -WindowStyle Hidden
        if (-not (Test-Path -LiteralPath $Png)) { throw "Browser made no screenshot of $Url (exit $($p.ExitCode))" }
    }
    $toUrl = { param($path) ([Uri](Resolve-Path -LiteralPath $path).Path).AbsoluteUri }
    Invoke-Shot (& $toUrl $card) "$work\card.png" 1200 630
    Invoke-Shot (& $toUrl $svg) "$work\icon.png" 512 512 -Clear

    & python $finish "$work\card.png" "$work\icon.png" $Repo
    if ($LASTEXITCODE -ne 0) { throw "finish_images.py failed (exit $LASTEXITCODE)" }
    foreach ($o in $outputs) {
        $item = Get-Item -LiteralPath (Join-Path $Repo $o)
        '{0,-22} {1,8:N0} bytes' -f $o, $item.Length
    }
}
finally {
    Remove-Item -Recurse -Force -LiteralPath $work -ErrorAction SilentlyContinue
}
