SCMMS-001-05G - Healthcare Contracts, SLA & Maintenance Analytics

BASELINE: SCMMS-001-05F source (expected SHA-256 in manifest.json).
SCOPE: Only src/content/own/HealthcareWorkspace/index.tsx.
NO backend, database, Docker, authentication, Git or routing changes.

ADDITIONS:
- Contract/warranty details, contract references on work orders, reference deletion protection
- Response/resolution SLA dates and breach indicators
- Work-order labor/other-parts cost and downtime metrics
- Preventive/corrective counts, contract coverage, bilingual reports
- CSV columns for new fields, date/cost/reference validation

LIMITATIONS: In-memory records only. SLA indicators are date-based and illustrative, not a contractual server-side SLA engine. Cost totals are unitless and must use a consistent currency. Browser acceptance is required.

INSTALL (Windows PowerShell 5.1):
  Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\SCMMS-001-05G-healthcare-contracts-sla-analytics.zip" -DestinationPath 'C:\smartcmms' -Force
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File 'C:\smartcmms\SCMMS-001-05G\INSTALL.ps1'
  if ($LASTEXITCODE -ne 0) { throw 'SCMMS-001-05G install failed' }
  Set-Location C:\smartcmms\frontend
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'SCMMS-001-05G build failed' }

If the ZIP extracts into a nested folder, locate INSTALL.ps1 with Get-ChildItem -Recurse.
