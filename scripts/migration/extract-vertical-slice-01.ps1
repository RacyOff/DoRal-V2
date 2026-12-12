$ErrorActionPreference = 'Stop'

$migrationRoot = $PSScriptRoot
$scriptsRoot = Split-Path -Parent $migrationRoot
$v2Root = Split-Path -Parent $scriptsRoot
$workspaceRoot = Split-Path -Parent $v2Root
$sourceRoot = (Resolve-Path -LiteralPath (Join-Path $workspaceRoot 'DoRal')).Path
$outputRoot = Join-Path $v2Root 'staging\vertical-slice-01'
$extractor = Join-Path $migrationRoot 'extract-vertical-slice-01.mjs'

function Get-GitSnapshot {
  param([string]$Repository)

  $head = (git -C $Repository rev-parse HEAD).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw 'Unable to read the V1 Git HEAD.'
  }

  $statusLines = @(git -C $Repository status --porcelain=v1)
  if ($LASTEXITCODE -ne 0) {
    throw 'Unable to read the V1 Git status.'
  }

  $trackedFiles = @(git -C $Repository ls-files).Count
  if ($LASTEXITCODE -ne 0) {
    throw 'Unable to count tracked V1 files.'
  }

  return [ordered]@{
    head = $head
    status = ($statusLines -join "`n")
    clean = $statusLines.Count -eq 0
    trackedFiles = $trackedFiles
  }
}

$before = Get-GitSnapshot -Repository $sourceRoot
if (-not $before.clean) {
  throw 'Safety stop: V1 must be clean before extraction.'
}

& node $extractor
$extractorExitCode = $LASTEXITCODE

$after = Get-GitSnapshot -Repository $sourceRoot
$unchanged =
  $before.head -eq $after.head -and
  $before.status -eq $after.status -and
  $before.trackedFiles -eq $after.trackedFiles

$verification = [ordered]@{
  verifiedAt = (Get-Date -Format o)
  sourceRoot = $sourceRoot
  before = $before
  after = $after
  unchanged = $unchanged
}

[System.IO.Directory]::CreateDirectory($outputRoot) | Out-Null
$verificationPath = Join-Path $outputRoot 'READ_ONLY_VERIFICATION.json'
$verificationJson = $verification | ConvertTo-Json -Depth 5
$utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($verificationPath, "$verificationJson`n", $utf8WithoutBom)

if (-not $unchanged) {
  throw 'Safety stop: the V1 Git fingerprint changed during extraction.'
}

if ($extractorExitCode -ne 0) {
  throw "Vertical-slice extraction failed with exit code $extractorExitCode."
}

Write-Output "V1 Git fingerprint unchanged: $($after.head)"
Write-Output "V1 worktree clean: $($after.clean)"
