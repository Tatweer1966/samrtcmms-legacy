import type {
  AssetRecord,
  AssetSpecificationField,
  SpecificationValue
} from './asset.types';
import type { AssetRegistrySnapshot } from './asset.registry';

export type AssetValidationMode = 'create' | 'edit';
export type AssetValidationLanguage = 'en' | 'ar';
export type AssetValidationSeverity = 'error' | 'warning';

export interface AssetValidationIssue {
  field: string;
  code: string;
  severity: AssetValidationSeverity;
  message: string;
}

export interface AssetValidationResult {
  valid: boolean;
  errors: AssetValidationIssue[];
  warnings: AssetValidationIssue[];
}

export interface AssetValidationInput {
  asset: AssetRecord;
  snapshot: AssetRegistrySnapshot;
  mode: AssetValidationMode;
  language: AssetValidationLanguage;
}

const lifecycleStates = [
  'in_stock', 'installed', 'in_service',
  'out_of_service', 'retired', 'disposed'
];

const conditions = [
  'working', 'degraded', 'failed',
  'under_inspection', 'unknown'
];

const criticalities = [
  'low', 'medium', 'high', 'critical'
];

const strategies = [
  'corrective', 'preventive', 'predictive',
  'condition_based', 'risk_based'
];

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) === value;
}

function validAssetDate(value: string): boolean {
  if (validDate(value)) return true;

  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);

  if (!match || !validDate(match[1])) return false;

  const hour = Number(match[2]);
  const minute = Number(match[3]);
  const second = Number(match[4]);

  if (hour > 23 || minute > 59 || second > 59) {
    return false;
  }

  if (match[6] !== 'Z') {
    const offsetHour = Number(match[6].slice(1, 3));
    const offsetMinute = Number(match[6].slice(4, 6));

    if (offsetHour > 23 || offsetMinute > 59) {
      return false;
    }
  }

  return Number.isFinite(Date.parse(value));
}
function missing(value: SpecificationValue | undefined): boolean {
  return value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '');
}

function specificationValid(
  value: SpecificationValue | undefined,
  field: AssetSpecificationField
): boolean {
  if (missing(value)) return !field.required;

  switch (field.dataType) {
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'date':
      return typeof value === 'string' && validDate(value);
    case 'select':
      return typeof value === 'string' &&
        (field.options ?? []).includes(value);
    case 'text':
      return typeof value === 'string';
    default:
      return false;
  }
}

export function validateAssetDefinition({
  asset,
  snapshot,
  mode,
  language
}: AssetValidationInput): AssetValidationResult {
  const errors: AssetValidationIssue[] = [];
  const warnings: AssetValidationIssue[] = [];

  const add = (
    severity: AssetValidationSeverity,
    field: string,
    code: string,
    en: string,
    ar: string
  ) => {
    const issue: AssetValidationIssue = {
      severity,
      field,
      code,
      message: language === 'ar' ? ar : en
    };
    (severity === 'error' ? errors : warnings).push(issue);
  };

  const originalAsset = mode === 'edit'
    ? snapshot.assets.find(item => item.id === asset.id)
    : undefined;
  const code = asset.code.trim();
  const name = asset.name.trim();

  if (!code) {
    add('error', 'code', 'REQUIRED_CODE',
      'Asset code is required.', 'كود الأصل مطلوب');
  }

  if (!name) {
    add('error', 'name', 'REQUIRED_NAME',
      'Asset name is required.', 'اسم الأصل مطلوب');
  }

  if (mode === 'edit' &&
      !snapshot.assets.some(item => item.id === asset.id)) {
    add('error', 'id', 'UNKNOWN_ASSET',
      'Asset does not exist.', 'الأصل غير موجود');
  }

  if (mode === 'create' && asset.id &&
      snapshot.assets.some(item => item.id === asset.id)) {
    add('error', 'id', 'DUPLICATE_ID',
      'Asset identifier already exists.',
      'معرف الأصل موجود بالفعل');
  }

  if (code && snapshot.assets.some(item =>
    item.code.trim().toLowerCase() === code.toLowerCase() &&
    (mode === 'create' || item.id !== asset.id)
  )) {
    add('error', 'code', 'DUPLICATE_CODE',
      'Asset code already exists.', 'كود الأصل مستخدم بالفعل');
  }

  const facility = snapshot.facilities.find(
    item => item.id === asset.facilityId
  );
  const location = snapshot.locations.find(
    item => item.id === asset.locationId
  );

  if (!facility || !facility.active) {
    add('error', 'facilityId', 'INVALID_FACILITY',
      'Select an active registered facility.',
      'اختر منشأة مسجلة ونشطة');
  }

  if (!location || !location.active) {
    add('error', 'locationId', 'INVALID_LOCATION',
      'Select an active registered location.',
      'اختر موقعا مسجلا ونشطا');
  } else if (facility && location.facilityId !== facility.id) {
    add('error', 'locationId', 'FACILITY_LOCATION_MISMATCH',
      'Location does not belong to the selected facility.',
      'الموقع لا يتبع المنشأة المختارة');
  }

  const category = snapshot.categories.find(
    item => item.id === asset.categoryId
  );
  const assetType = snapshot.assetTypes.find(
    item => item.id === asset.assetTypeId
  );

  if (!category) {
    add(
      (mode === 'create' || originalAsset?.categoryId !== asset.categoryId)
        ? 'error' : 'warning',
      'categoryId', 'UNRESOLVED_CATEGORY',
      'Asset category is not registered.',
      'تصنيف الأصل غير مسجل'
    );
  }

  if (!assetType) {
    add(
      (mode === 'create' || originalAsset?.assetTypeId !== asset.assetTypeId)
        ? 'error' : 'warning',
      'assetTypeId', 'UNRESOLVED_TYPE',
      'Asset type is not registered.',
      'نوع الأصل غير مسجل'
    );
  }

  if (category && assetType &&
      assetType.categoryId !== category.id) {
    add('error', 'assetTypeId', 'CATEGORY_TYPE_MISMATCH',
      'Asset type does not belong to the selected category.',
      'نوع الأصل لا يتبع التصنيف المختار');
  }

  if (!lifecycleStates.includes(asset.lifecycleState)) {
    add('error', 'lifecycleState', 'INVALID_LIFECYCLE',
      'Invalid lifecycle state.', 'حالة دورة الحياة غير صالحة');
  }

  if (!conditions.includes(asset.maintenance.condition)) {
    add('error', 'maintenance.condition', 'INVALID_CONDITION',
      'Invalid asset condition.', 'الحالة الفنية غير صالحة');
  }

  if (!criticalities.includes(asset.maintenance.criticality)) {
    add('error', 'maintenance.criticality', 'INVALID_CRITICALITY',
      'Invalid criticality.', 'درجة الأهمية غير صالحة');
  }

  if (!strategies.includes(asset.maintenance.strategy)) {
    add('error', 'maintenance.strategy', 'INVALID_STRATEGY',
      'Invalid maintenance strategy.',
      'استراتيجية الصيانة غير صالحة');
  }

  const dates: Array<[string, string | undefined]> = [
    ['acquisitionAt', asset.acquisitionAt],
    ['installedAt', asset.installedAt],
    ['commissionedAt', asset.commissionedAt],
    ['warrantyExpiresAt', asset.warrantyExpiresAt],
    ['retiredAt', asset.retiredAt],
    ['maintenance.lastInspectionAt',
      asset.maintenance.lastInspectionAt],
    ['maintenance.nextInspectionAt',
      asset.maintenance.nextInspectionAt]
  ];

  for (const [field, value] of dates) {
    if (value && !validAssetDate(value)) {
      add('error', field, 'INVALID_DATE',
        'Invalid date.', 'تاريخ غير صالح');
    }
  }

  const chronological: Array<[string, string | undefined,
    string, string | undefined]> = [
    ['acquisitionAt', asset.acquisitionAt,
      'installedAt', asset.installedAt],
    ['installedAt', asset.installedAt,
      'commissionedAt', asset.commissionedAt],
    ['maintenance.lastInspectionAt',
      asset.maintenance.lastInspectionAt,
      'maintenance.nextInspectionAt',
      asset.maintenance.nextInspectionAt]
  ];

  for (const [firstKey, first, secondKey, second] of chronological) {
    if (first && second &&
        validAssetDate(first) &&
        validAssetDate(second) &&
        first.slice(0, 10) > second.slice(0, 10)) {
      add('error', secondKey, 'DATE_ORDER',
        `${secondKey} must not precede ${firstKey}.`,
        'ترتيب التواريخ غير صحيح');
    }
  }

  if (asset.parentAssetId) {
    if (asset.parentAssetId === asset.id && asset.id) {
      add('error', 'parentAssetId', 'SELF_PARENT',
        'An asset cannot be its own parent.',
        'لا يمكن أن يكون الأصل تابعا لنفسه');
    } else if (!snapshot.assets.some(
      item => item.id === asset.parentAssetId
    )) {
      add('error', 'parentAssetId', 'UNKNOWN_PARENT',
        'Parent asset does not exist.',
        'الأصل الرئيسي غير موجود');
    }
  }

  if (asset.parentAssetId && asset.parentAssetId !== asset.id) {
    const visited = new Set<string>();
    let currentId: string | undefined = asset.parentAssetId;
    let cycleDetected = false;

    while (currentId) {
      if (currentId === asset.id || visited.has(currentId)) {
        cycleDetected = true;
        break;
      }

      visited.add(currentId);

      const parent = snapshot.assets.find(
        item => item.id === currentId
      );

      currentId = parent?.parentAssetId;
    }

    if (cycleDetected) {
      add(
        'error',
        'parentAssetId',
        'PARENT_CYCLE',
        'Circular asset hierarchy is not permitted.',
        'لا يسمح بوجود علاقة دائرية بين الأصول'
      );
    }
  }
  const template = snapshot.specificationTemplates.find(
    item => item.id === assetType?.specificationTemplateId &&
      item.categoryId === asset.categoryId
  );

  if (assetType?.specificationTemplateId && !template) {
    add('warning', 'specifications', 'MISSING_TEMPLATE',
      'Assigned specification template is unavailable.',
      'قالب المواصفات المرتبط غير متاح');
  }

  if (template) {
    for (const field of template.fields) {
      if (!specificationValid(
        asset.specifications[field.key], field
      )) {
        add('error', `specifications.${field.key}`,
          'INVALID_SPECIFICATION',
          `Invalid or missing specification: ${field.labelEn}.`,
          `خاصية غير صالحة أو مفقودة: ${field.labelAr}`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}
