<#
.SYNOPSIS
Adds a video clip to the archive: a small web MP4 plus a poster JPEG in archive\, and put lines for both in the deploy workflow.

.DESCRIPTION
Re-encodes the source with ffmpeg to H.264/AAC at most -MaxWidth pixels wide (shape kept), with the
moov atom up front so it starts playing before it has fully downloaded. Saves a poster frame taken at
-PosterAt seconds. Adds "put archive/<Name>.mp4" and "put archive/<Name>.jpg" after the last archive put
line in .github\workflows\deploy.yml if missing. Safe to re-run. Needs ffmpeg and ffprobe on PATH.

.PARAMETER Source
Path of the original video, for example an MP4 saved from Instagram.

.PARAMETER Name
File name for the archive copy, without folder or extension, for example "inclusion-circle".

.PARAMETER MaxWidth
Largest width in pixels. Default 540. Smaller sources are not scaled up.

.PARAMETER Crf
x264 quality, 18 (best) to 35 (smallest). Default 27.

.PARAMETER PosterAt
Second of the clip to use for the poster. Default 1.

.PARAMETER Repo
The site folder. Defaults to the folder above this script.

.EXAMPLE
.\tools\Add-ArchiveVideo.ps1 -Source "$env:DOWNLOADS\circle.mp4" -Name inclusion-circle -PosterAt 3 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true)][string]$Source,
    [Parameter(Mandatory = $true)][ValidatePattern('^[a-z0-9][a-z0-9-]*$')][string]$Name,
    [ValidateRange(120, 1920)][int]$MaxWidth = 540,
    [ValidateRange(18, 35)][int]$Crf = 27,
    [ValidateRange(0, 3600)][double]$PosterAt = 1,
    [string]$Repo = (Split-Path -Parent $PSScriptRoot)
)
$ErrorActionPreference = 'Stop'
foreach ($tool in 'ffmpeg', 'ffprobe') { if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool not found on PATH" } }
if (-not (Test-Path -LiteralPath $Source)) { throw "Source not found: $Source" }
$deploy = Join-Path $Repo '.github\workflows\deploy.yml'
if (-not (Test-Path -LiteralPath $deploy)) { throw "Deploy workflow not found: $deploy" }
$src = (Resolve-Path -LiteralPath $Source).Path
$archiveDir = Join-Path $Repo 'archive'
$mp4 = Join-Path $archiveDir "$Name.mp4"
$jpg = Join-Path $archiveDir "$Name.jpg"

$dur = [double](& ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $src)
if ($PosterAt -gt $dur) { throw "PosterAt $PosterAt is past the end of the clip ($dur s)" }
$scale = "scale='min($MaxWidth,iw)':-2"

if ($PSCmdlet.ShouldProcess($mp4, "Encode (max width $MaxWidth, crf $Crf) and save poster at ${PosterAt}s")) {
    New-Item -ItemType Directory -Force $archiveDir | Out-Null
    & ffmpeg -v error -y -i $src -vf $scale -c:v libx264 -preset slow -crf $Crf -pix_fmt yuv420p -profile:v high -c:a aac -b:a 96k -ac 2 -movflags +faststart $mp4
    if ($LASTEXITCODE) { throw "ffmpeg failed encoding $src" }
    & ffmpeg -v error -y -ss $PosterAt -i $src -frames:v 1 -vf $scale -q:v 4 $jpg
    if ($LASTEXITCODE) { throw "ffmpeg failed saving the poster" }
}

$text = [System.IO.File]::ReadAllText($deploy)
$nl = if ($text.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.Generic.List[string]]($text -split "`r?`n")
foreach ($ext in 'mp4', 'jpg') {
    $putLine = "put archive/$Name.$ext /home/takesavillage/takesavillage.la/archive/$Name.$ext"
    if ($lines | Where-Object { $_.Trim() -eq $putLine }) { continue }
    $last = -1
    for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i].Trim() -like 'put archive/*') { $last = $i } }
    if ($last -lt 0) { throw 'No "put archive/" line found in the deploy workflow to add after.' }
    $indent = ($lines[$last] -replace '^(\s*).*$', '$1')
    if ($PSCmdlet.ShouldProcess($deploy, "Add: $putLine")) { $lines.Insert($last + 1, $indent + $putLine) }
}
if (($lines -join $nl) -ne $text) { [System.IO.File]::WriteAllText($deploy, ($lines -join $nl)) }

$out = [pscustomobject]@{ File = "archive/$Name.mp4"; Poster = "archive/$Name.jpg"; Width = $null; Height = $null; Seconds = [Math]::Round($dur, 1); KB = $null }
if (Test-Path -LiteralPath $mp4) {
    $wh = (& ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $mp4) -split ','
    $out.Width = [int]$wh[0]; $out.Height = [int]$wh[1]; $out.KB = [int]((Get-Item -LiteralPath $mp4).Length / 1KB)
}
$out
