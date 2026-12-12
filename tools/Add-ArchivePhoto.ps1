<#
.SYNOPSIS
Adds a photo to the archive: resizes it into archive\<Name>.jpg and gives it a put line in the deploy workflow.

.DESCRIPTION
Scales the source image to the archive's width (360px by default, keeping its shape), saves it as a JPEG
in archive\, and adds "put archive/<Name>.jpg ..." after the last archive put line in
.github\workflows\deploy.yml if that line is not there yet. Prints the width and height to use in the
<img> tag. Safe to re-run: the photo is rewritten and the put line is never added twice.

.PARAMETER Source
Path of the original image (JPEG or PNG), for example a photo saved from Instagram.

.PARAMETER Name
File name for the archive copy, without folder or extension, for example "chanukah".

.PARAMETER Width
Width of the archive copy in pixels. Default 360, which every archive photo uses.

.PARAMETER Quality
JPEG quality, 1 to 100. Default 82.

.PARAMETER Repo
The site folder. Defaults to the folder above this script.

.EXAMPLE
.\tools\Add-ArchivePhoto.ps1 -Source "$env:DOWNLOADS\drums.jpg" -Name chanukah -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true)][string]$Source,
    [Parameter(Mandatory = $true)][ValidatePattern('^[a-z0-9][a-z0-9-]*$')][string]$Name,
    [ValidateRange(50, 4000)][int]$Width = 360,
    [ValidateRange(1, 100)][int]$Quality = 82,
    [string]$Repo = (Split-Path -Parent $PSScriptRoot)
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

if (-not (Test-Path -LiteralPath $Source)) { throw "Source not found: $Source" }
$deploy = Join-Path $Repo '.github\workflows\deploy.yml'
if (-not (Test-Path -LiteralPath $deploy)) { throw "Deploy workflow not found: $deploy" }
$archiveDir = Join-Path $Repo 'archive'
$target = Join-Path $archiveDir "$Name.jpg"

$src = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath $Source).Path)
try {
    $height = [int][Math]::Round($src.Height * $Width / $src.Width)
    if ($PSCmdlet.ShouldProcess($target, "Save ${Width}x$height JPEG")) {
        New-Item -ItemType Directory -Force $archiveDir | Out-Null
        $bmp = New-Object System.Drawing.Bitmap $Width, $height
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        try {
            $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $attr = New-Object System.Drawing.Imaging.ImageAttributes
            $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
            $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $Width, $height), 0, 0, $src.Width, $src.Height, [System.Drawing.GraphicsUnit]::Pixel, $attr)
            $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
            $params = New-Object System.Drawing.Imaging.EncoderParameters 1
            $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$Quality)
            $bmp.Save($target, $codec, $params)
        }
        finally { $g.Dispose(); $bmp.Dispose() }
    }
}
finally { $src.Dispose() }

$putLine = "put archive/$Name.jpg /home/takesavillage/takesavillage.la/archive/$Name.jpg"
$text = [System.IO.File]::ReadAllText($deploy)
$nl = if ($text.Contains("`r`n")) { "`r`n" } else { "`n" }
$lines = [System.Collections.Generic.List[string]]($text -split "`r?`n")
if ($lines | Where-Object { $_.Trim() -eq $putLine }) {
    Write-Verbose 'Deploy workflow already has the put line.'
}
else {
    $last = -1
    for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i].Trim() -like 'put archive/*') { $last = $i } }
    if ($last -lt 0) { throw 'No "put archive/" line found in the deploy workflow to add after.' }
    $indent = ($lines[$last] -replace '^(\s*).*$', '$1')
    if ($PSCmdlet.ShouldProcess($deploy, "Add: $putLine")) {
        $lines.Insert($last + 1, $indent + $putLine)
        [System.IO.File]::WriteAllText($deploy, ($lines -join $nl))
    }
}

[pscustomobject]@{ File = "archive/$Name.jpg"; Width = $Width; Height = $height }
