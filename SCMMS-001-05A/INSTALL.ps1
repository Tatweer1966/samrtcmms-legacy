$ErrorActionPreference = 'Stop'
$root = 'C:\smartcmms\frontend'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifest = Get-Content -LiteralPath (Join-Path $here 'manifest.json') -Raw | ConvertFrom-Json
if (!(Test-Path -LiteralPath (Join-Path $root 'package.json'))) { throw 'Frontend not found' }
foreach ($item in $manifest.files) {
  $target = Join-Path $root ($item.path.Replace('/', '\'))
  if (!(Test-Path -LiteralPath $target)) { throw "Missing: $target" }
  $hash = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
  if ($hash -ne $item.expected_sha256) { throw "Source mismatch, no changes applied: $target" }
}
$backup = Join-Path 'C:\smartcmms' ('backups\SCMMS-001-05A-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
foreach ($item in $manifest.files) {
  $target = Join-Path $root ($item.path.Replace('/', '\'))
  $save = Join-Path $backup ($item.path.Replace('/', '\'))
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $save) | Out-Null
  Copy-Item -LiteralPath $target -Destination $save
}
foreach ($item in $manifest.files) {
  $target = Join-Path $root ($item.path.Replace('/', '\'))
  $source = Join-Path $here ('payload\' + $item.path.Replace('/', '\'))
  Copy-Item -LiteralPath $source -Destination $target -Force
  if ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $item.new_sha256) { throw "Post-copy hash mismatch: $target; restore from $backup" }
}
Write-Host 'PASS: SCMMS-001-05A branding patch installed.'
Write-Host "Backup: $backup"
Write-Host 'No Git push, backend, database, or Docker changes.'
