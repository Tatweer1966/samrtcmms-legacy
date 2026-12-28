param([string]$Root = 'C:\smartcmms\frontend')
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifest = Get-Content -LiteralPath (Join-Path $here 'manifest.json') -Raw | ConvertFrom-Json
$rootPath = (Resolve-Path -LiteralPath $Root).Path
$expectedRoot = [IO.Path]::GetFullPath('C:\smartcmms\frontend')
if (-not [string]::Equals($rootPath.TrimEnd('\'), $expectedRoot.TrimEnd('\'), [StringComparison]::OrdinalIgnoreCase)) { throw 'Refusing to modify an unexpected frontend root.' }
$entries = @($manifest.files.PSObject.Properties)
foreach ($entry in $entries) {
  $target = Join-Path $rootPath ($entry.Name.Replace('/', '\'))
  if ($entry.Value.expectedSha256) {
    if (-not (Test-Path -LiteralPath $target)) { throw "Missing source: $target" }
    $hash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
    if ($hash -ne $entry.Value.expectedSha256) { throw "Source hash mismatch: $target. No files changed." }
  } elseif (Test-Path -LiteralPath $target) { throw "New file already exists: $target" }
}
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = Join-Path (Split-Path -Parent $rootPath) "backups\SCMMS-001-05B-$stamp"
foreach ($entry in $entries) {
  if ($entry.Value.expectedSha256) {
    $relative = $entry.Name.Replace('/', '\')
    $dest = Join-Path $backup $relative
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dest) | Out-Null
    Copy-Item -LiteralPath (Join-Path $rootPath $relative) -Destination $dest
  }
}
try {
  foreach ($entry in $entries) {
    $relative = $entry.Name.Replace('/', '\')
    $source = Join-Path $here "payload\$relative"
    $target = Join-Path $rootPath $relative
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
    Copy-Item -LiteralPath $source -Destination $target -Force
    if ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $entry.Value.newSha256) { throw "Post-write hash mismatch: $relative" }
  }
} catch {
  foreach ($entry in $entries) {
    $relative = $entry.Name.Replace('/', '\')
    $target = Join-Path $rootPath $relative
    $original = Join-Path $backup $relative
    if (Test-Path -LiteralPath $original) { Copy-Item -LiteralPath $original -Destination $target -Force }
    elseif (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Force }
  }
  throw
}
Write-Host 'PASS: SCMMS-001-05B frontend patch installed.'
Write-Host "Backup: $backup"
Write-Host 'Run npm run build in C:\smartcmms\frontend and report the result.'
