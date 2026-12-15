<#
.SYNOPSIS
Tests Update-Fonts.ps1 on a scratch folder.

.DESCRIPTION
Makes a temporary site folder with a small site.css and deploy workflow, checks that -WhatIf changes
nothing, runs the script, checks the five woff2 files, the @font-face block and the put lines, then
runs it again and checks nothing was added twice. Needs the internet (Google Fonts). Exits 1 on any
failure.

.PARAMETER Repo
The site folder whose tools\Update-Fonts.ps1 is tested. Defaults to the folder above this script.

.EXAMPLE
.\tools\Test-UpdateFonts.ps1
#>
[CmdletBinding()]
param([string]$Repo = (Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference = 'Stop'

$scratch = Join-Path ([IO.Path]::GetTempPath()) ("test-update-fonts-" + [guid]::NewGuid().ToString('N'))
$failed = 0
function Assert-That([bool]$Ok, [string]$What) {
    if ($Ok) { "ok    $What" } else { "FAIL  $What"; $script:failed++ }
}
try {
    New-Item -ItemType Directory -Force "$scratch\.github\workflows" | Out-Null
    $cssText = "body { font-family: 'Nunito', sans-serif; }`n"
    $ymlText = "          put site.css /home/takesavillage/takesavillage.la/site.css`n          put index.html /home/takesavillage/takesavillage.la/index.html`n"
    [IO.File]::WriteAllText("$scratch\site.css", $cssText)
    [IO.File]::WriteAllText("$scratch\.github\workflows\deploy.yml", $ymlText)
    $script = Join-Path $Repo 'tools\Update-Fonts.ps1'

    & $script -Repo $scratch -WhatIf | Out-Null
    Assert-That (-not (Test-Path "$scratch\fonts")) '-WhatIf downloads nothing'
    Assert-That ([IO.File]::ReadAllText("$scratch\site.css") -eq $cssText) '-WhatIf leaves site.css alone'

    & $script -Repo $scratch | Out-Null
    $woff = @(Get-ChildItem "$scratch\fonts" -Filter *.woff2)
    Assert-That ($woff.Count -eq 5) "five woff2 files (got $($woff.Count))"
    $css = [IO.File]::ReadAllText("$scratch\site.css")
    Assert-That ($css.StartsWith('/* fonts:begin')) 'site.css starts with the fonts block'
    Assert-That (([regex]::Matches($css, '@font-face')).Count -eq 5) 'five @font-face rules'
    Assert-That ($css.Contains("body { font-family: 'Nunito'")) 'the rest of site.css is kept'
    $yml = [IO.File]::ReadAllText("$scratch\.github\workflows\deploy.yml")
    Assert-That ($yml.IndexOf('put fonts/') -lt $yml.IndexOf('put site.css')) 'font put lines come before site.css'
    Assert-That (([regex]::Matches($yml, 'put fonts/')).Count -eq 5) 'five font put lines'

    & $script -Repo $scratch | Out-Null
    $css2 = [IO.File]::ReadAllText("$scratch\site.css")
    $yml2 = [IO.File]::ReadAllText("$scratch\.github\workflows\deploy.yml")
    Assert-That (([regex]::Matches($css2, 'fonts:begin')).Count -eq 1) 're-run keeps one fonts block'
    Assert-That ($yml2 -eq $yml) 're-run adds no put lines'
}
finally {
    Remove-Item -Recurse -Force -LiteralPath $scratch -ErrorAction SilentlyContinue
}
if ($failed) { "$failed check(s) failed"; exit 1 }
'all checks passed'
