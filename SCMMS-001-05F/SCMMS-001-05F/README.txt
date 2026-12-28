SCMMS-001-05F — Healthcare workflow extension

Scope: existing HealthcareWorkspace frontend only. No backend, database, authentication, Docker or Git changes.

Changes:
- Preventive maintenance and calibration due indicators
- Spare-parts selection and quantity on work orders
- Stock availability derived from completed work-order consumption
- Validation for insufficient stock, invalid part references and quantities
- Protection against deleting referenced parts or renaming referenced equipment IDs
- Resource availability view, low-stock recalculation, bilingual labels and CSV export fields

Data remains in-memory and resets on refresh. The installation checks the exact corrected 05E source hash and backs up before replacing the file.

Install: extract to C:\smartcmms\SCMMS-001-05F, then run INSTALL.ps1 in PowerShell.
Build acceptance: cd C:\smartcmms\frontend; npm run build; check $LASTEXITCODE.
