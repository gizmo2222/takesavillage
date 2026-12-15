<#
.SYNOPSIS
Downloads the site's three Google fonts (Latin subset) into fonts\ and writes their @font-face rules into site.css.

.DESCRIPTION
Asks Google Fonts for the same families and weights the site has always used, keeps the "latin"
faces (the copy uses nothing outside them), saves each variable woff2 once as
fonts\<family>-<style>.woff2, and replaces the block between "/* fonts:begin" and "/* fonts:end */"
at the top of site.css (adding it if missing). Adds "-mkdir fonts" and a put line per file to the
deploy workflow, before the site.css line, if they are not there yet. Safe to re-run. After it
changes site.css, bump site.css?v= in every page.

.PARAMETER Repo
The site folder. Defaults to the folder above this script.

.PARAMETER FontsUrl
The Google Fonts css2 address to copy from. Defaults to the site's families and weights.

.EXAMPLE
.\tools\Update-Fonts.ps1 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [string]$Repo = (Split-Path -Parent $PSScriptRoot),
    [string]$FontsUrl = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;800&family=Fraunces:ital,opsz,wght@0,9..144,600..800;1,9..144,500..700&family=Nunito:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap'
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
# woff2 is only served to a browser that says it reads it
$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

$cssPath = Join-Path $Repo 'site.css'
$deploy = Join-Path $Repo '.github\workflows\deploy.yml'
foreach ($f in $cssPath, $deploy) { if (-not (Test-Path -LiteralPath $f)) { throw "Missing: $f" } }

$google = (Invoke-WebRequest -UseBasicParsing -Uri $FontsUrl -UserAgent $ua).Content
$faces = foreach ($m in [regex]::Matches($google, '/\* latin \*/\s*@font-face \{([^}]*)\}')) {
    $body = $m.Groups[1].Value
    [pscustomobject]@{
        Family = [regex]::Match($body, "font-family: '([^']+)'").Groups[1].Value
        Style  = [regex]::Match($body, 'font-style: (\w+)').Groups[1].Value
        Weight = [regex]::Match($body, 'font-weight: ([\d ]+);').Groups[1].Value.Trim()
        Url    = [regex]::Match($body, 'url\(([^)]+)\)').Groups[1].Value
        Range  = [regex]::Match($body, 'unicode-range: ([^;]+);').Groups[1].Value
    }
}
if (-not $faces) { throw 'Google Fonts returned no latin faces.' }

# one file per family and style; the weights it serves become one range
$groups = $faces | Group-Object Family, Style
$rules = @()
$files = @()
foreach ($g in $groups) {
    $first = $g.Group[0]
    if (@($g.Group.Url | Sort-Object -Unique).Count -ne 1) { throw "$($first.Family) $($first.Style) comes in more than one file; this script expects variable fonts." }
    $weights = $g.Group.Weight -split ' ' | ForEach-Object { [int]$_ } | Sort-Object
    $range = if ($weights[0] -eq $weights[-1]) { "$($weights[0])" } else { "$($weights[0]) $($weights[-1])" }
    $name = ($first.Family.ToLower() -replace '\s+', '') + "-$($first.Style).woff2"
    $files += [pscustomobject]@{ Name = $name; Url = $first.Url }
    $rules += "@font-face { font-family: '$($first.Family)'; font-style: $($first.Style); font-weight: $range; font-display: swap; src: url(fonts/$name) format('woff2'); unicode-range: $($first.Range); }"
}
$block = "/* fonts:begin (written by tools\Update-Fonts.ps1: Google Fonts, Latin subset, served from fonts/) */`n" + ($rules -join "`n") + "`n/* fonts:end */"

if (-not $PSCmdlet.ShouldProcess($Repo, "Download $($files.Count) fonts into fonts\, update site.css and the deploy workflow")) {
    $files | ForEach-Object { "would save fonts\$($_.Name)" }
    return
}

$fontDir = Join-Path $Repo 'fonts'
New-Item -ItemType Directory -Force $fontDir | Out-Null
foreach ($f in $files) {
    $target = Join-Path $fontDir $f.Name
    Invoke-WebRequest -UseBasicParsing -Uri $f.Url -UserAgent $ua -OutFile $target
    $head = [IO.File]::ReadAllBytes($target)[0..3]
    if ([Text.Encoding]::ASCII.GetString($head) -ne 'wOF2') { throw "Not a woff2 file: $target" }
    '{0,-28} {1,8:N0} bytes' -f "fonts\$($f.Name)", (Get-Item -LiteralPath $target).Length
}

$css = [IO.File]::ReadAllText($cssPath)
$pattern = '(?s)/\* fonts:begin.*?/\* fonts:end \*/'
if ($css -match $pattern) { $css = [regex]::Replace($css, $pattern, { param($m) $block }) }
else { $css = $block + "`n`n" + $css }
[IO.File]::WriteAllText($cssPath, $css)

$yml = [IO.File]::ReadAllText($deploy)
$nl = if ($yml.Contains("`r`n")) { "`r`n" } else { "`n" }
$anchor = [regex]::Match($yml, '(?m)^(\s*)put site\.css .*$')
if (-not $anchor.Success) { throw 'No "put site.css" line in the deploy workflow.' }
$indent = $anchor.Groups[1].Value
$remote = '/home/takesavillage/takesavillage.la'
$add = @()
if ($yml -notmatch [regex]::Escape("-mkdir $remote/fonts")) { $add += "$indent-mkdir $remote/fonts" }
foreach ($f in $files) {
    $line = "put fonts/$($f.Name) $remote/fonts/$($f.Name)"
    if ($yml -notmatch [regex]::Escape($line)) { $add += "$indent$line" }
}
if ($add) {
    $yml = $yml.Insert($anchor.Index, (($add -join $nl) + $nl))
    [IO.File]::WriteAllText($deploy, $yml)
    "deploy workflow: added $($add.Count) line(s)"
}
'site.css: fonts block written; bump site.css?v= in every page'
