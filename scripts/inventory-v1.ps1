$ErrorActionPreference = 'Stop'

$v2Root = Split-Path -Parent $PSScriptRoot
$workspaceRoot = Split-Path -Parent $v2Root
$sourceRoot = (Resolve-Path -LiteralPath (Join-Path $workspaceRoot 'DoRal')).Path
$outputRoot = Join-Path $v2Root 'reports\v1-inventory'
$inventoryScript = Join-Path $PSScriptRoot 'inventory-v1.mjs'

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

& node $inventoryScript $sourceRoot $outputRoot
if ($LASTEXITCODE -ne 0) {
  throw "V1 inventory failed with exit code $LASTEXITCODE."
}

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

$verificationPath = Join-Path $outputRoot 'READ_ONLY_VERIFICATION.json'
$verificationJson = $verification | ConvertTo-Json -Depth 5
$utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($verificationPath, "$verificationJson`n", $utf8WithoutBom)

if (-not $unchanged) {
  throw 'Safety stop: the V1 Git fingerprint changed during the inventory run.'
}

Write-Output "V1 Git fingerprint unchanged: $($after.head)"
Write-Output "V1 worktree clean: $($after.clean)"
