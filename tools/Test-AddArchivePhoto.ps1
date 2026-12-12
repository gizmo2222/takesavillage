<#
.SYNOPSIS
Tests Add-ArchivePhoto.ps1 on a scratch copy of the site layout.

.DESCRIPTION
Builds a temporary folder with a fake deploy workflow and a generated 1152x1536 image, runs the script
with -WhatIf, then for real twice, and checks the photo's size and that the put line was added once,
after the last archive line. Exits 1 on any failure. Removes the scratch folder afterwards.

.PARAMETER Keep
Leave the scratch folder in place for inspection.

.EXAMPLE
.\tools\Test-AddArchivePhoto.ps1
#>
param([switch]$Keep)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$script = Join-Path $PSScriptRoot 'Add-ArchivePhoto.ps1'
$root = Join-Path ([System.IO.Path]::GetTempPath()) ("tav-test-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$fail = 0
function Assert-That([bool]$ok, [string]$what) {
    if ($ok) { Write-Host "ok   $what" } else { Write-Host "FAIL $what"; $script:fail++ }
}
try {
    New-Item -ItemType Directory -Force (Join-Path $root '.github\workflows') | Out-Null
    $deploy = Join-Path $root '.github\workflows\deploy.yml'
    $yml = "          put index.html /x/index.html`r`n          put archive/a.jpg /x/archive/a.jpg`r`n          put archive/b.jpg /x/archive/b.jpg`r`n          SFTP`r`n"
    [System.IO.File]::WriteAllText($deploy, $yml)
    $srcPath = Join-Path $root 'src.jpg'
    $bmp = New-Object System.Drawing.Bitmap 1152, 1536
    $bmp.Save($srcPath, [System.Drawing.Imaging.ImageFormat]::Jpeg); $bmp.Dispose()

    & $script -Source $srcPath -Name 'new-one' -Repo $root -WhatIf | Out-Null
    Assert-That (-not (Test-Path (Join-Path $root 'archive\new-one.jpg'))) '-WhatIf writes no photo'
    Assert-That ([System.IO.File]::ReadAllText($deploy) -eq $yml) '-WhatIf leaves the workflow alone'

    $out = & $script -Source $srcPath -Name 'new-one' -Repo $root
    & $script -Source $srcPath -Name 'new-one' -Repo $root | Out-Null
    $img = [System.Drawing.Image]::FromFile((Join-Path $root 'archive\new-one.jpg'))
    Assert-That ($img.Width -eq 360 -and $img.Height -eq 480) "photo is 360x480 (got $($img.Width)x$($img.Height))"
    $img.Dispose()
    Assert-That ($out.Height -eq 480) 'reports the height'
    $lines = [System.IO.File]::ReadAllText($deploy) -split "`r`n"
    $hits = @($lines | Where-Object { $_ -like '*archive/new-one.jpg*' })
    Assert-That ($hits.Count -eq 1) 'put line added exactly once after two runs'
    Assert-That ($lines[3] -eq '          put archive/new-one.jpg /home/takesavillage/takesavillage.la/archive/new-one.jpg') 'put line follows the last archive line, same indent'
    Assert-That ([System.IO.File]::ReadAllText($deploy).Contains("SFTP`r`n")) 'CRLF endings kept'
}
finally {
    if (-not $Keep) { Remove-Item -Recurse -Force $root -ErrorAction SilentlyContinue }
}
if ($fail) { Write-Host "$fail failed"; exit 1 }
Write-Host 'all passed'
