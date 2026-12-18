<#
.SYNOPSIS
Checks that every file the deploy workflow uploads is the same on the live site as in git.

.DESCRIPTION
Reads the `put` lines of .github\workflows\deploy.yml, downloads each file from the live site and
compares its git blob hash with the same path at -Ref. Reads only: nothing is changed, locally or
on the server. Exits 1 if any file differs or cannot be fetched.

.PARAMETER BaseUrl
The live site's address, without a trailing slash.

.PARAMETER Ref
The git ref the live site should match. The default is what was last pushed.

.PARAMETER Quiet
Print only the files that differ and the summary line.

.EXAMPLE
.\tools\Test-LiveSite.ps1 -Quiet
#>
[CmdletBinding()]
param(
    [string]$BaseUrl = 'https://takesavillage.la',
    [string]$Ref = 'origin/master',
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$repo = Split-Path -Parent $PSScriptRoot
$workflow = Join-Path $repo '.github\workflows\deploy.yml'
$marker = '/takesavillage.la/'

$files = @()
foreach ($line in [System.IO.File]::ReadAllLines($workflow)) {
    if ($line -match '^\s*put\s+"([^"]+)"\s+"([^"]+)"\s*$' -or $line -match '^\s*put\s+(\S+)\s+(\S+)\s*$') {
        $remote = $Matches[2]
        $at = $remote.IndexOf($marker)
        if ($at -lt 0) { continue }
        $files += [pscustomobject]@{ Local = $Matches[1]; Web = $remote.Substring($at + $marker.Length) }
    }
}
if ($files.Count -eq 0) { Write-Error "No put lines found in $workflow" }

$temp = Join-Path ([System.IO.Path]::GetTempPath()) ('live-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $temp | Out-Null
$bad = 0
try {
    foreach ($f in $files) {
        $want = (& git -C $repo rev-parse "${Ref}:$($f.Local)" 2>$null)
        if ($LASTEXITCODE -ne 0) { Write-Output "NOT IN GIT  $($f.Local)"; $bad++; continue }
        $url = $BaseUrl + '/' + (($f.Web -split '/' | ForEach-Object { [uri]::EscapeDataString($_) }) -join '/')
        $out = Join-Path $temp 'file.bin'
        try {
            Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing
        } catch {
            Write-Output "NOT FETCHED $($f.Web)  ($($_.Exception.Message))"; $bad++; continue
        }
        $got = (& git -C $repo hash-object --no-filters $out)
        if ($got -eq $want) {
            if (-not $Quiet) { Write-Output "same        $($f.Web)" }
        } else {
            Write-Output "DIFFERENT   $($f.Web)"; $bad++
        }
    }
} finally {
    Remove-Item -Recurse -Force $temp
}

Write-Output "$($files.Count - $bad) of $($files.Count) files match $Ref at $BaseUrl"
if ($bad -gt 0) { exit 1 }
