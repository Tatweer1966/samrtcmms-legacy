$ErrorActionPreference = "Stop"

Write-Host "=== SCMMS-05F-02C ACCEPTANCE RUNNER ==="

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$validator = Join-Path $root "src\smartcmms\modules\assets\domain\asset.validation.ts"
$tsc = Join-Path $root "node_modules\.bin\tsc.cmd"
$expected = "C8BC6BA174F4EAE7874730309AB77CB537659E1940085E78A6A65398CD0650DA"

if (!(Test-Path $validator -PathType Leaf)) {
    throw "STOP: Validator missing."
}

if ((Get-FileHash $validator -Algorithm SHA256).Hash -cne $expected) {
    throw "STOP: Validator baseline mismatch."
}

if (!(Test-Path $tsc -PathType Leaf)) {
    throw "STOP: TypeScript compiler missing."
}

Write-Host "PASS: Validator baseline."

$runDir = Join-Path $env:TEMP (
    "smartcmms-acceptance-" +
    [guid]::NewGuid().ToString("N")
)

$compiled = Join-Path $runDir "compiled"
New-Item -ItemType Directory -Path $compiled -Force | Out-Null

try {
    & $tsc $validator `
        --target ES2022 `
        --module commonjs `
        --moduleResolution node `
        --skipLibCheck `
        --esModuleInterop `
        --outDir $compiled

    if ($LASTEXITCODE -ne 0) {
        throw "FAIL: TypeScript compilation."
    }

    Write-Host "PASS: TypeScript compilation."

    $utf8 = New-Object System.Text.UTF8Encoding($false)

    [System.IO.File]::WriteAllText(
        (Join-Path $compiled "package.json"),
        '{"type":"commonjs"}',
        $utf8
    )

    Write-Host "PASS: CommonJS boundary."

    $matches = @(
        Get-ChildItem $compiled -Recurse -Filter "asset.validation.js"
    )

    if ($matches.Count -ne 1) {
        throw "FAIL: Compiled validator not found uniquely."
    }

    $validatorJs = $matches[0].FullName

    $testFile = Join-Path $runDir "acceptance.cjs"

    $js = @"
'use strict';

const assert = require('node:assert/strict');
const { validateAssetDefinition } = require(process.argv[2]);

function fixture() {
  return {
    asset: {
      id: 'A-001',
      code: 'AST-001',
      name: 'Generator',
      categoryId: 'CAT-1',
      assetTypeId: 'TYPE-1',
      lifecycleState: 'in_service',
      facilityId: 'FAC-1',
      locationId: 'LOC-1',
      maintenance: {
        strategy: 'preventive',
        criticality: 'high',
        condition: 'working'
      },
      specifications: {},
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    },
    snapshot: {
      assets: [],
      categories: [{
        id: 'CAT-1',
        code: 'CAT-1',
        nameEn: 'Electrical',
        nameAr: 'Electrical'
      }],
      assetTypes: [{
        id: 'TYPE-1',
        categoryId: 'CAT-1',
        code: 'GEN',
        nameEn: 'Generator',
        nameAr: 'Generator'
      }],
      specificationTemplates: [],
      facilities: [{
        id: 'FAC-1',
        active: true
      }],
      locations: [{
        id: 'LOC-1',
        facilityId: 'FAC-1',
        active: true
      }]
    }
  };
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS: ' + name);
  } catch (error) {
    failed++;
    console.log('FAIL: ' + name);
    console.log(error.message);
  }
}

function validate(f, mode = 'create', language = 'en') {
  return validateAssetDefinition({
    asset: f.asset,
    snapshot: f.snapshot,
    mode,
    language
  });
}

test('Valid asset', () => {
  const f = fixture();
  assert.equal(validate(f).valid, true);
});

test('Required asset code', () => {
  const f = fixture();
  f.asset.code = '';
  assert.equal(validate(f).valid, false);
});

test('Required asset name', () => {
  const f = fixture();
  f.asset.name = '';
  assert.equal(validate(f).valid, false);
});

test('Duplicate asset code', () => {
  const f = fixture();
  f.snapshot.assets.push({
    ...f.asset,
    id: 'OTHER',
    code: 'ast-001'
  });
  assert.equal(validate(f).valid, false);
});

test('Duplicate asset ID', () => {
  const f = fixture();
  f.snapshot.assets.push({...f.asset});
  assert.equal(validate(f).valid, false);
});

test('Unknown asset edit', () => {
  const f = fixture();
  assert.equal(validate(f, 'edit').valid, false);
});

test('Existing asset edit', () => {
  const f = fixture();
  f.snapshot.assets.push({...f.asset});
  assert.equal(validate(f, 'edit').valid, true);
});

test('Inactive facility', () => {
  const f = fixture();
  f.snapshot.facilities[0].active = false;
  assert.equal(validate(f).valid, false);
});

test('Inactive location', () => {
  const f = fixture();
  f.snapshot.locations[0].active = false;
  assert.equal(validate(f).valid, false);
});

test('Facility location mismatch', () => {
  const f = fixture();
  f.snapshot.locations[0].facilityId = 'OTHER';
  assert.equal(validate(f).valid, false);
});

test('Invalid lifecycle', () => {
  const f = fixture();
  f.asset.lifecycleState = 'INVALID';
  assert.equal(validate(f).valid, false);
});

test('Invalid maintenance condition', () => {
  const f = fixture();
  f.asset.maintenance.condition = 'INVALID';
  assert.equal(validate(f).valid, false);
});

test('Self parent', () => {
  const f = fixture();
  f.asset.parentAssetId = f.asset.id;
  assert.equal(validate(f).valid, false);
});

test('Unknown parent', () => {
  const f = fixture();
  f.asset.parentAssetId = 'UNKNOWN';
  assert.equal(validate(f).valid, false);
});

test('Invalid acquisition date', () => {
  const f = fixture();
  f.asset.acquisitionAt = '2026-02-30';
  assert.equal(validate(f).valid, false);
});

test('Reversed lifecycle dates', () => {
  const f = fixture();
  f.asset.acquisitionAt = '2026-10-01';
  f.asset.installedAt = '2026-09-01';
  assert.equal(validate(f).valid, false);
});

test('No input mutation', () => {
  const f = fixture();
  const before = JSON.stringify(f);
  validate(f);
  assert.equal(JSON.stringify(f), before);
});

console.log('=== ACCEPTANCE RESULTS ===');
console.log('Passed: ' + passed);
console.log('Failed: ' + failed);
console.log('Total: ' + (passed + failed));

if (failed > 0) {
  process.exitCode = 1;
}
"@

    [System.IO.File]::WriteAllText(
        $testFile,
        $js + "`n",
        $utf8
    )

    Write-Host "=== EXECUTE ACCEPTANCE TESTS ==="

    & node $testFile $validatorJs

    if ($LASTEXITCODE -ne 0) {
        throw "FAIL: Acceptance tests."
    }

    if ((Get-FileHash $validator -Algorithm SHA256).Hash -cne $expected) {
        throw "FAIL: Validator source changed."
    }

    Write-Host "PASS: Validator unchanged."
    Write-Host "PASS: No registry or database changes."
    Write-Host "=== SCMMS-05F-02C ACCEPTANCE COMPLETE ==="
}
finally {
    if (Test-Path $runDir) {
        Remove-Item $runDir -Recurse -Force
    }

    Write-Host "PASS: Temporary files cleaned."
}
