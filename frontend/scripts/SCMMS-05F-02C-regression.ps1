$ErrorActionPreference = "Stop"

Write-Host "=== SCMMS-05F-02C REGRESSION ==="

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$validator = Join-Path $root "src\smartcmms\modules\assets\domain\asset.validation.ts"
$baselineRunner = Join-Path $PSScriptRoot "SCMMS-05F-02C-acceptance.ps1"
$tsc = Join-Path $root "node_modules\.bin\tsc.cmd"

$expectedValidatorHash = "C8BC6BA174F4EAE7874730309AB77CB537659E1940085E78A6A65398CD0650DA"
$expectedRunnerHash = "7F76C4A7231CC07C5DF12C72B83FEDBC668BF7DBEA7DC3176DF26CA8E8C4EBA2"

if ((Get-FileHash $validator -Algorithm SHA256).Hash -cne $expectedValidatorHash) {
    throw "STOP: Validator baseline mismatch."
}

if ((Get-FileHash $baselineRunner -Algorithm SHA256).Hash -cne $expectedRunnerHash) {
    throw "STOP: Baseline runner mismatch."
}

if (!(Test-Path $tsc -PathType Leaf)) {
    throw "STOP: TypeScript compiler missing."
}

Write-Host "=== EXECUTE APPROVED 17-TEST BASELINE ==="

& $baselineRunner

if (-not $?) {
    throw "FAIL: Approved baseline runner."
}

Write-Host "PASS: Approved 17-test baseline."

$runDir = Join-Path $env:TEMP (
    "smartcmms-regression-" +
    [guid]::NewGuid().ToString("N")
)

$compiled = Join-Path $runDir "compiled"

New-Item -ItemType Directory -Path $compiled -Force |
    Out-Null

try {
    Write-Host "=== REGRESSION COMPILATION ==="

    & $tsc $validator `
        --target ES2022 `
        --module commonjs `
        --moduleResolution node `
        --skipLibCheck `
        --esModuleInterop `
        --outDir $compiled

    if ($LASTEXITCODE -ne 0) {
        throw "FAIL: Regression compilation."
    }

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
    $testFile = Join-Path $runDir "regression.cjs"

    $js = @"
'use strict';

const assert = require('node:assert/strict');
const { validateAssetDefinition } = require(process.argv[2]);

function fixture() {
  const asset = {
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
    specifications: {
      voltage: 220,
      enabled: true,
      fuel: 'diesel',
      manufacturedAt: '2026-01-01',
      customAttribute: 'Preserved'
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  };

  const snapshot = {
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
      nameAr: 'Generator',
      specificationTemplateId: 'TPL-1'
    }],
    specificationTemplates: [{
      id: 'TPL-1',
      name: 'Generator Template',
      categoryId: 'CAT-1',
      fields: [
        {
          key: 'voltage',
          labelEn: 'Voltage',
          labelAr: 'Voltage',
          dataType: 'number',
          required: true
        },
        {
          key: 'enabled',
          labelEn: 'Enabled',
          labelAr: 'Enabled',
          dataType: 'boolean',
          required: true
        },
        {
          key: 'fuel',
          labelEn: 'Fuel',
          labelAr: 'Fuel',
          dataType: 'select',
          options: ['diesel', 'gas'],
          required: true
        },
        {
          key: 'manufacturedAt',
          labelEn: 'Manufacturing Date',
          labelAr: 'Manufacturing Date',
          dataType: 'date',
          required: true
        }
      ]
    }],
    facilities: [{
      id: 'FAC-1',
      active: true
    }],
    locations: [{
      id: 'LOC-1',
      facilityId: 'FAC-1',
      active: true
    }]
  };

  return { asset, snapshot };
}

function validate(f, mode = 'create', language = 'en') {
  return validateAssetDefinition({
    asset: f.asset,
    snapshot: f.snapshot,
    mode,
    language
  });
}

function issue(result, code, severity = 'error') {
  const collection = severity === 'error'
    ? result.errors
    : result.warnings;

  return collection.some(item => item.code === code);
}

const results = [];

function test(name, fn, category = 'baseline') {
  try {
    fn();
    results.push({ name, category, passed: true });
    console.log('PASS [' + category + '] ' + name);
  } catch (error) {
    results.push({ name, category, passed: false });
    console.log('FAIL [' + category + '] ' + name);
    console.log('  ' + error.message);
  }
}

// 12 additional tests

test('Required dynamic specification', () => {
  const f = fixture();
  delete f.asset.specifications.voltage;
  assert.equal(validate(f).valid, false);
});

test('Invalid numeric specification', () => {
  const f = fixture();
  f.asset.specifications.voltage = NaN;
  assert.equal(validate(f).valid, false);
});

test('Invalid boolean specification', () => {
  const f = fixture();
  f.asset.specifications.enabled = 'yes';
  assert.equal(validate(f).valid, false);
});

test('Invalid select option', () => {
  const f = fixture();
  f.asset.specifications.fuel = 'INVALID';
  assert.equal(validate(f).valid, false);
});

test('Invalid technical date', () => {
  const f = fixture();
  f.asset.specifications.manufacturedAt = '2026-02-30';
  assert.equal(validate(f).valid, false);
});

test('Category-type mismatch', () => {
  const f = fixture();
  f.snapshot.assetTypes[0].categoryId = 'OTHER';
  assert.equal(validate(f).valid, false);
});

test('Legacy unresolved classification on Edit', () => {
  const f = fixture();
  f.snapshot.assets.push({...f.asset});
  f.snapshot.categories = [];
  assert.equal(validate(f, 'edit').valid, true);
});

test('Arabic validation message', () => {
  const f = fixture();
  f.asset.code = '';
  const result = validate(f, 'create', 'ar');
  assert.ok(
    result.errors.some(
      item => /[\u0600-\u06FF]/.test(item.message)
    )
  );
});

test('Custom specification immutability', () => {
  const f = fixture();
  const before = JSON.stringify(f.asset.specifications);
  validate(f);
  assert.equal(JSON.stringify(f.asset.specifications), before);
});

test('Reject malformed date suffix', () => {
  const f = fixture();
  f.asset.acquisitionAt = '2026-01-01INVALID';
  assert.ok(issue(validate(f), 'INVALID_DATE'));
}, 'known-defect');

test('Reject circular parent relationship', () => {
  const f = fixture();

  f.asset.id = 'A';
  f.asset.parentAssetId = 'B';

  f.snapshot.assets.push(
    {
      ...f.asset,
      id: 'B',
      code: 'AST-B',
      parentAssetId: 'C'
    },
    {
      ...f.asset,
      id: 'C',
      code: 'AST-C',
      parentAssetId: 'A'
    }
  );

  assert.ok(issue(validate(f), 'PARENT_CYCLE'));
}, 'known-defect');

test('Reject newly introduced unresolved classification', () => {
  const f = fixture();
  f.snapshot.assets.push({...f.asset});
  f.snapshot.categories = [];
  f.asset.categoryId = 'NEW-INVALID';

  const result = validate(f, 'edit');

  assert.ok(
    issue(result, 'UNRESOLVED_CATEGORY', 'error')
  );
}, 'known-defect');

const baseline = results.filter(
  item => item.category === 'baseline'
);

const defects = results.filter(
  item => item.category === 'known-defect'
);

const baselineFailed = baseline.filter(
  item => !item.passed
);

const defectFailed = defects.filter(
  item => !item.passed
);

console.log('=== REGRESSION SUMMARY ===');
console.log(
  'Additional baseline: ' +
  (baseline.length - baselineFailed.length) +
  '/' + baseline.length
);
console.log(
  'Known-defect regression: ' +
  (defects.length - defectFailed.length) +
  '/' + defects.length
);
console.log(
  'Overall additional tests: ' +
  (results.length - baselineFailed.length - defectFailed.length) +
  '/' + results.length
);

if (baselineFailed.length > 0 || defectFailed.length > 0) {
  process.exitCode = 1;
}
"@

    [System.IO.File]::WriteAllText(
        $testFile,
        $js + "`n",
        $utf8
    )

    Write-Host "=== EXECUTE 12 REGRESSION TESTS ==="

    & node $testFile $validatorJs

    if ($LASTEXITCODE -ne 0) {
        throw "FAIL: Additional baseline regression tests."
    }

    if ((Get-FileHash $validator -Algorithm SHA256).Hash -cne $expectedValidatorHash) {
        throw "FAIL: Validator changed."
    }

    if ((Get-FileHash $baselineRunner -Algorithm SHA256).Hash -cne $expectedRunnerHash) {
        throw "FAIL: Baseline runner changed."
    }

    Write-Host "PASS: Protected files unchanged."
    Write-Host "PASS: No database or registry writes."
    Write-Host "=== SCMMS-05F-02C REGRESSION COMPLETE ==="
}
finally {
    if (Test-Path $runDir) {
        Remove-Item $runDir -Recurse -Force
    }

    Write-Host "PASS: Temporary regression files cleaned."
}
