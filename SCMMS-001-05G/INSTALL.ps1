$ErrorActionPreference = 'Stop'
$root = 'C:\smartcmms\frontend'
$package = Split-Path -Parent $MyInvocation.MyCommand.Path
$manifest = Get-Content -LiteralPath (Join-Path $package 'manifest.json') -Raw | ConvertFrom-Json
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = "C:\smartcmms\backups\SCMMS-001-05G-$stamp"
$items = @($manifest.files)
foreach ($entry in $items) {
    $relative = $entry.path.Replace('/', '\')
    $target = Join-Path $root $relative
    $source = Join-Path (Join-Path $package 'payload') $relative
    if (!(Test-Path -LiteralPath $target)) { throw "Missing target: $target" }
    if (!(Test-Path -LiteralPath $source)) { throw "Missing payload: $source" }
    $actual = (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actual -ne $entry.expected_sha256) { throw "Source hash mismatch: $relative. No files modified." }
    $incoming = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($incoming -ne $entry.new_sha256) { throw "Payload hash mismatch: $relative. No files modified." }
}
New-Item -ItemType Directory -Force -Path $backup | Out-Null
foreach ($entry in $items) {
    $relative = $entry.path.Replace('/', '\')
    $target = Join-Path $root $relative
    $copy = Join-Path $backup $relative
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $copy) | Out-Null
    Copy-Item -LiteralPath $target -Destination $copy
}
try {
    foreach ($entry in $items) {
        $relative = $entry.path.Replace('/', '\')
        Copy-Item -LiteralPath (Join-Path (Join-Path $package 'payload') $relative) -Destination (Join-Path $root $relative) -Force
        $actual = (Get-FileHash -LiteralPath (Join-Path $root $relative) -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($actual -ne $entry.new_sha256) { throw "Post-install hash mismatch: $relative" }
    }
} catch {
    foreach ($entry in $items) {
        $relative = $entry.path.Replace('/', '\')
        Copy-Item -LiteralPath (Join-Path $backup $relative) -Destination (Join-Path $root $relative) -Force
    }
    throw
}
Write-Host 'PASS: SCMMS-001-05G healthcare contracts SLA and maintenance analytics patch installed.'
Write-Host "Backup: $backup"
Write-Host 'No backend, database, Docker, Git or authentication modifications.'
Write-Host 'Run npm run build to validate compilation.'
