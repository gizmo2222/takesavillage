<#
.SYNOPSIS
Tests Add-ArchiveVideo.ps1 on a scratch copy of the site layout.

.DESCRIPTION
Builds a temporary folder with a fake deploy workflow and a generated 3-second 720x960 clip with sound,
runs the script with -WhatIf, then for real twice, and checks the clip size, the poster and that each put
line was added once. Exits 1 on any failure. Needs ffmpeg and ffprobe on PATH.

.PARAMETER Keep
Leave the scratch folder in place for inspection.

.EXAMPLE
.\tools\Test-AddArchiveVideo.ps1
#>
param([switch]$Keep)
$ErrorActionPreference = 'Stop'
$script = Join-Path $PSScriptRoot 'Add-ArchiveVideo.ps1'
$root = Join-Path ([System.IO.Path]::GetTempPath()) ("tav-vtest-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$fail = 0
function Assert-That([bool]$ok, [string]$what) {
    if ($ok) { Write-Host "ok   $what" } else { Write-Host "FAIL $what"; $script:fail++ }
}
try {
    New-Item -ItemType Directory -Force (Join-Path $root '.github\workflows') | Out-Null
    $deploy = Join-Path $root '.github\workflows\deploy.yml'
    $yml = "          put archive/a.jpg /x/archive/a.jpg`r`n          SFTP`r`n"
    [System.IO.File]::WriteAllText($deploy, $yml)
    $srcPath = Join-Path $root 'src.mp4'
    & ffmpeg -v error -y -f lavfi -i testsrc=size=720x960:rate=30:duration=3 -f lavfi -i sine=frequency=440:duration=3 -c:v libx264 -c:a aac -shortest $srcPath
    if ($LASTEXITCODE) { throw 'could not make the test clip' }

    & $script -Source $srcPath -Name 'clip' -Repo $root -WhatIf | Out-Null
    Assert-That (-not (Test-Path (Join-Path $root 'archive\clip.mp4'))) '-WhatIf writes no clip'
    Assert-That ([System.IO.File]::ReadAllText($deploy) -eq $yml) '-WhatIf leaves the workflow alone'

    $out = & $script -Source $srcPath -Name 'clip' -Repo $root
    & $script -Source $srcPath -Name 'clip' -Repo $root | Out-Null
    Assert-That ($out.Width -eq 540 -and $out.Height -eq 720) "clip is 540x720 (got $($out.Width)x$($out.Height))"
    Assert-That (Test-Path (Join-Path $root 'archive\clip.jpg')) 'poster saved'
    $audio = & ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 (Join-Path $root 'archive\clip.mp4')
    Assert-That ($audio -eq 'aac') 'sound kept'
    $text = [System.IO.File]::ReadAllText($deploy)
    Assert-That (([regex]::Matches($text, 'archive/clip\.mp4 ')).Count -eq 1) 'mp4 put line added once'
    Assert-That (([regex]::Matches($text, 'archive/clip\.jpg ')).Count -eq 1) 'poster put line added once'
    Assert-That ($text.EndsWith("SFTP`r`n")) 'put lines go before SFTP, CRLF kept'
}
finally {
    if (-not $Keep) { Remove-Item -Recurse -Force $root -ErrorAction SilentlyContinue }
}
if ($fail) { Write-Host "$fail failed"; exit 1 }
Write-Host 'all passed'
