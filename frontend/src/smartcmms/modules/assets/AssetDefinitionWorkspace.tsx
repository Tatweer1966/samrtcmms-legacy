import React, { useEffect, useState } from 'react';
import {
  Box, Button, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Paper,
  Stack, TextField, MenuItem, Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAssetRegistry } from './domain/AssetRegistryProvider';
import type { AssetRecord } from './domain/asset.types';

type Section =
  | 'general'
  | 'technical'
  | 'maintenance'
  | 'location'
  | 'lifecycle'
  | 'documents'
  | 'relationships';

const sections: Section[] = [
  'general',
  'technical',
  'maintenance',
  'location',
  'lifecycle',
  'documents',
  'relationships'
];

const labels = {
  en: {
    title: 'Full Asset Definition',
    close: 'Close',
    noAsset: 'Select an asset to view its definition.',
    missing: 'Not recorded',
    readOnly: 'Read-only preview - editing will be enabled in a later milestone',
    general: 'General Data',
    technical: 'Technical Specifications',
    maintenance: 'Maintenance Data',
    location: 'Physical Location',
    lifecycle: 'Lifecycle & Warranty',
    documents: 'Documents',
    relationships: 'Relationships'
  },
  ar: {
    title: 'التعريف الكامل للأصل',
    close: 'إغلاق',
    noAsset: 'اختر أصلاً لعرض بياناته.',
    missing: 'غير مسجل',
    readOnly: 'عرض فقط - سيتم تفعيل التعديل في مرحلة لاحقة',
    general: 'البيانات العامة',
    technical: 'المواصفات الفنية',
    maintenance: 'بيانات الصيانة',
    location: 'الموقع الفعلي',
    lifecycle: 'دورة الحياة والضمان',
    documents: 'المستندات',
    relationships: 'العلاقات'
  }
};

export type AssetDefinitionMode = 'create' | 'view' | 'edit';

type AssetDraft = AssetRecord;

const createEmptyDraft = (): AssetDraft => ({
  id: '',
  code: '',
  name: '',
  categoryId: 'UNCLASSIFIED',
  assetTypeId: 'UNCLASSIFIED',
  lifecycleState: 'in_stock',
  maintenance: {
    strategy: 'corrective',
    criticality: 'medium',
    condition: 'unknown'
  },
  facilityId: '',
  locationId: '',
  specifications: {},
  createdAt: '',
  updatedAt: ''
});

const cloneAssetDraft = (asset: AssetRecord): AssetDraft => ({
  ...asset,
  maintenance: { ...asset.maintenance },
  specifications: { ...asset.specifications }
});

interface Props {
  mode?: AssetDefinitionMode;
  open: boolean;
  assetId: string | null;
  onClose: () => void;
}

export default function AssetDefinitionWorkspace({
  open,
  assetId,
  onClose,
  mode = 'view'
}: Props) {
  const { i18n } = useTranslation();
  const ar = i18n.language.toLowerCase().startsWith('ar');
  const t = ar ? labels.ar : labels.en;
  const { snapshot } = useAssetRegistry();
  const [section, setSection] = useState<Section>('general');
  const [draft, setDraft] = useState<AssetDraft | null>(null);
  const [newSpecificationKey, setNewSpecificationKey] = useState('');
  const [specificationError, setSpecificationError] = useState('');

  const modeLabel = ar
    ? mode === 'create'
      ? '\u0625\u0636\u0627\u0641\u0629 \u0623\u0635\u0644'
      : mode === 'edit'
      ? '\u062a\u0639\u062f\u064a\u0644 \u0623\u0635\u0644'
      : '\u0639\u0631\u0636 \u0627\u0644\u0623\u0635\u0644'
    : mode === 'create'
    ? 'Create Asset'
    : mode === 'edit'
    ? 'Edit Asset'
    : 'View Asset';

  const modeNotice = ar
    ? '\u0648\u0636\u0639 \u0627\u0644\u0639\u0631\u0636 \u0641\u0642\u0637 \u062d\u0627\u0644\u064a\u0627\u064b - \u0633\u064a\u062a\u0645 \u062a\u0641\u0639\u064a\u0644 \u0627\u0644\u062a\u062d\u0631\u064a\u0631 \u0648\u0627\u0644\u062d\u0641\u0638 \u0641\u064a \u0627\u0644\u0645\u0631\u062d\u0644\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629'
    : 'Preview only - editing and saving will be enabled in the next milestone';

  const asset = snapshot.assets.find(
    (item) => item.id === assetId
  );

  useEffect(() => {
    if (!open) {
      setDraft(null);
      return;
    }

    setSection('general');
    setNewSpecificationKey('');
    setSpecificationError('');

    if (mode === 'create') {
      setDraft(createEmptyDraft());
    } else if (mode === 'edit' && asset) {
      setDraft(cloneAssetDraft(asset));
    } else {
      setDraft(null);
    }
  }, [open, mode, assetId]);

  const activeRecord = mode === 'view' ? asset : draft;

  const location = asset
    ? snapshot.locations.find(
        (item) => item.id === asset.locationId
      )
    : undefined;

  const facility = asset
    ? snapshot.facilities.find(
        (item) => item.id === asset.facilityId
      )
    : undefined;

  const category = asset
    ? snapshot.categories.find(
        (item) => item.id === asset.categoryId
      )
    : undefined;

  const assetType = asset
    ? snapshot.assetTypes.find(
        (item) => item.id === asset.assetTypeId
      )
    : undefined;

  const display = (value: string | number | boolean | null | undefined) => {
    if (value === undefined || value === null || value === '') {
      return t.missing;
    }
    return String(value);
  };

  const field = (nameEn: string, nameAr: string, value?: string | number | boolean | null) => (
    <Paper variant="outlined" sx={{ p: 1.5, minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {ar ? nameAr : nameEn}
      </Typography>
      <Typography sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
        {display(value)}
      </Typography>
    </Paper>
  );

  const fields = (items: React.ReactNode[]) => (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: 'repeat(2, minmax(0, 1fr))'
        },
        gap: 2
      }}
    >
      {items.map((item, index) => (
        <Box key={index} sx={{ minWidth: 0 }}>
          {item}
        </Box>
      ))}
    </Box>
  );

  const editableField = (
    nameEn: string,
    nameAr: string,
    key: keyof Pick<
      AssetRecord,
      | 'code'
      | 'name'
      | 'nameAr'
      | 'description'
      | 'manufacturer'
      | 'model'
      | 'serialNumber'
      | 'supplierId'
    >,
    required = false,
    multiline = false
  ) => (
    <TextField
      fullWidth
      required={required}
      multiline={multiline}
      minRows={multiline ? 3 : undefined}
      label={ar ? nameAr : nameEn}
      value={draft?.[key] ?? ''}
      onChange={(event) =>
        setDraft((current) =>
          current
            ? { ...current, [key]: event.target.value }
            : current
        )
      }
    />
  );

  const editableSelect = (
    nameEn: string,
    nameAr: string,
    key: 'categoryId' | 'assetTypeId',
    options: Array<{
      id: string;
      nameEn: string;
      nameAr: string;
    }>
  ) => {
    const selected = draft?.[key] ?? '';
    const registered = options.some((item) => item.id === selected);

    return (
      <TextField
        select
        fullWidth
        label={ar ? nameAr : nameEn}
        value={selected}
        onChange={(event) =>
          setDraft((current) =>
            current
              ? { ...current, [key]: event.target.value }
              : current
          )
        }
      >
        {!registered && selected && (
          <MenuItem value={selected}>
            {selected}
          </MenuItem>
        )}
        {options.map((item) => (
          <MenuItem key={item.id} value={item.id}>
            {ar ? item.nameAr : item.nameEn}
          </MenuItem>
        ))}
      </TextField>
    );
  };

  const renderEditableGeneral = () =>
    fields([
      editableField('Asset Code', 'كود الأصل', 'code', true),
      editableField('Asset Name', 'اسم الأصل', 'name', true),
      editableField('Arabic Name', 'الاسم بالعربية', 'nameAr'),
      editableField('Description', 'الوصف', 'description', false, true),
      editableSelect(
        'Category',
        'التصنيف',
        'categoryId',
        snapshot.categories
      ),
      editableSelect(
        'Equipment Type',
        'نوع المعدة',
        'assetTypeId',
        snapshot.assetTypes.filter(
          (item) =>
            !draft?.categoryId ||
            item.categoryId === draft.categoryId
        )
      ),
      editableField('Manufacturer', 'الشركة المصنعة', 'manufacturer'),
      editableField('Model', 'الموديل', 'model'),
      editableField('Serial Number', 'الرقم المسلسل', 'serialNumber'),
      editableField('Supplier Reference', 'مرجع المورد', 'supplierId')
    ]);
  const maintenanceSelect = (
    nameEn: string,
    nameAr: string,
    key: 'condition' | 'criticality' | 'strategy',
    options: string[]
  ) => (
    <TextField
      select
      fullWidth
      label={ar ? nameAr : nameEn}
      value={draft?.maintenance[key] ?? ''}
      onChange={(event) =>
        setDraft((current) =>
          current
            ? {
                ...current,
                maintenance: {
                  ...current.maintenance,
                  [key]: event.target.value
                }
              }
            : current
        )
      }
    >
      {options.map((option) => (
        <MenuItem key={option} value={option}>
          {option.replaceAll('_', ' ')}
        </MenuItem>
      ))}
    </TextField>
  );

  const maintenanceText = (
    nameEn: string,
    nameAr: string,
    key:
      | 'maintenanceTeamId'
      | 'serviceContractId'
      | 'lastInspectionAt'
      | 'nextInspectionAt',
    date = false
  ) => (
    <TextField
      fullWidth
      type={date ? 'date' : 'text'}
      label={ar ? nameAr : nameEn}
      InputLabelProps={{ shrink: date || undefined }}
      value={draft?.maintenance[key] ?? ''}
      onChange={(event) =>
        setDraft((current) =>
          current
            ? {
                ...current,
                maintenance: {
                  ...current.maintenance,
                  [key]: event.target.value
                }
              }
            : current
        )
      }
    />
  );

  const renderEditableMaintenance = () =>
    fields([
      <TextField
        select
        fullWidth
        label={ar ? 'حالة دورة الحياة' : 'Lifecycle State'}
        value={draft?.lifecycleState ?? 'in_stock'}
        onChange={(event) =>
          setDraft((current) =>
            current
              ? {
                  ...current,
                  lifecycleState: event.target.value as AssetRecord['lifecycleState']
                }
              : current
          )
        }
      >
        {[
          'in_stock',
          'installed',
          'in_service',
          'out_of_service',
          'retired',
          'disposed'
        ].map((option) => (
          <MenuItem key={option} value={option}>
            {option.replaceAll('_', ' ')}
          </MenuItem>
        ))}
      </TextField>,
      maintenanceSelect(
        'Condition',
        'الحالة الفنية',
        'condition',
        ['working', 'degraded', 'failed', 'under_inspection', 'unknown']
      ),
      maintenanceSelect(
        'Criticality',
        'درجة الأهمية',
        'criticality',
        ['low', 'medium', 'high', 'critical']
      ),
      maintenanceSelect(
        'Maintenance Strategy',
        'استراتيجية الصيانة',
        'strategy',
        ['corrective', 'preventive', 'predictive', 'condition_based', 'risk_based']
      ),
      maintenanceText('Last Inspection', 'آخر فحص', 'lastInspectionAt', true),
      maintenanceText('Next Inspection', 'الفحص القادم', 'nextInspectionAt', true),
      maintenanceText('Maintenance Team', 'فريق الصيانة', 'maintenanceTeamId'),
      maintenanceText('Service Contract', 'عقد الخدمة', 'serviceContractId')
    ]);
  const renderEditableLocation = () => {
    const selectedLocation = snapshot.locations.find(
      (item) => item.id === draft?.locationId
    );

    const availableFacilities = snapshot.facilities.filter(
      (item) => item.active
    );

    const availableLocations = snapshot.locations.filter(
      (item) =>
        item.active &&
        item.facilityId === draft?.facilityId
    );

    return fields([
      <TextField
        select
        fullWidth
        label={ar ? 'المنشأة' : 'Facility'}
        value={draft?.facilityId ?? ''}
        onChange={(event) =>
          setDraft((current) =>
            current
              ? {
                  ...current,
                  facilityId: event.target.value,
                  locationId: ''
                }
              : current
          )
        }
      >
        {availableFacilities.map((item) => (
          <MenuItem key={item.id} value={item.id}>
            {item.name}
          </MenuItem>
        ))}
      </TextField>,
      <TextField
        select
        fullWidth
        disabled={!draft?.facilityId}
        label={ar ? 'الموقع' : 'Location'}
        value={draft?.locationId ?? ''}
        onChange={(event) =>
          setDraft((current) =>
            current
              ? {
                  ...current,
                  locationId: event.target.value
                }
              : current
          )
        }
      >
        {availableLocations.map((item) => (
          <MenuItem key={item.id} value={item.id}>
            {item.name}
          </MenuItem>
        ))}
      </TextField>,
      <TextField
        fullWidth
        disabled
        label={ar ? 'مستوى الموقع' : 'Location Level'}
        value={selectedLocation?.level ?? ''}
      />,
      <TextField
        fullWidth
        label={ar ? 'موضع التركيب' : 'Installation Position'}
        value={draft?.installationPosition ?? ''}
        onChange={(event) =>
          setDraft((current) =>
            current
              ? {
                  ...current,
                  installationPosition: event.target.value
                }
              : current
          )
        }
      />,
      <TextField
        fullWidth
        disabled
        label={ar ? 'معرف الموقع' : 'Registered Location ID'}
        value={draft?.locationId ?? ''}
      />
    ]);
  };
  const lifecycleDate = (
    nameEn: string,
    nameAr: string,
    key:
      | 'acquisitionAt'
      | 'installedAt'
      | 'commissionedAt'
      | 'warrantyExpiresAt'
      | 'retiredAt'
  ) => (
    <TextField
      fullWidth
      type="date"
      label={ar ? nameAr : nameEn}
      InputLabelProps={{ shrink: true }}
      value={draft?.[key]?.slice(0, 10) ?? ''}
      onChange={(event) =>
        setDraft((current) =>
          current
            ? {
                ...current,
                [key]: event.target.value
              }
            : current
        )
      }
    />
  );

  const renderEditableLifecycle = () =>
    fields([
      lifecycleDate('Acquisition Date', 'تاريخ الشراء', 'acquisitionAt'),
      lifecycleDate('Installation Date', 'تاريخ التركيب', 'installedAt'),
      lifecycleDate('Commissioning Date', 'تاريخ التشغيل', 'commissionedAt'),
      lifecycleDate('Warranty Expiry', 'انتهاء الضمان', 'warrantyExpiresAt'),
      lifecycleDate('Retirement Date', 'تاريخ الاستبعاد', 'retiredAt'),
      <TextField
        fullWidth
        disabled
        label={ar ? 'تاريخ التسجيل' : 'Created At'}
        InputLabelProps={{ shrink: true }}
        value={draft?.createdAt ?? ''}
      />,
      <TextField
        fullWidth
        disabled
        label={ar ? 'آخر تحديث' : 'Updated At'}
        InputLabelProps={{ shrink: true }}
        value={draft?.updatedAt ?? ''}
      />
    ]);
  const specificationValidation = (
    value: AssetRecord['specifications'][string] | undefined,
    dataType: 'text' | 'number' | 'boolean' | 'date' | 'select',
    required: boolean,
    options: string[] = []
  ): string => {
    const missing =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '');

    if (missing) {
      return required
        ? (ar ? 'هذه الخاصية مطلوبة' : 'This attribute is required.')
        : '';
    }

    if (dataType === 'number') {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        return ar ? 'يجب إدخال رقم صالح' : 'Enter a valid number.';
      }
    }

    if (dataType === 'boolean' && typeof value !== 'boolean') {
      return ar ? 'يجب تحديد نعم أو لا' : 'Select Yes or No.';
    }

    if (dataType === 'date') {
      if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value
      ) {
        return ar ? 'تاريخ غير صالح' : 'Invalid date.';
      }
    }

    if (dataType === 'select') {
      if (typeof value !== 'string') {
        return ar ? 'قيمة غير صالحة' : 'Invalid selection.';
      }

      if (!options.includes(value)) {
        return ar
          ? 'قيمة تاريخية غير موجودة في الخيارات الحالية'
          : 'Historical value is not in the current options.';
      }
    }

    if (dataType === 'text' && typeof value !== 'string') {
      return ar ? 'يجب إدخال نص' : 'Enter a text value.';
    }

    return '';
  };
  const renderCustomSpecifications = (
    templateKeys: string[]
  ) => {
    const specifications = draft?.specifications ?? {};

    const customEntries = Object.entries(specifications).filter(
      ([key]) => !templateKeys.includes(key)
    );

    const addCustomSpecification = () => {
      const key = newSpecificationKey.trim();

      if (!key) {
        setSpecificationError(
          ar ? 'اسم الخاصية مطلوب' : 'Attribute name is required.'
        );
        return;
      }

      const existingKeys = Object.keys(specifications);

      if (
        existingKeys.some(
          (item) => item.toLowerCase() === key.toLowerCase()
        ) ||
        templateKeys.some(
          (item) => item.toLowerCase() === key.toLowerCase()
        )
      ) {
        setSpecificationError(
          ar ? 'اسم الخاصية موجود بالفعل' : 'Attribute already exists.'
        );
        return;
      }

      setDraft((current) =>
        current
          ? {
              ...current,
              specifications: {
                ...current.specifications,
                [key]: ''
              }
            }
          : current
      );

      setNewSpecificationKey('');
      setSpecificationError('');
    };

    const updateCustomSpecification = (
      key: string,
      value: string | number | boolean | null
    ) => {
      setDraft((current) =>
        current
          ? {
              ...current,
              specifications: {
                ...current.specifications,
                [key]: value
              }
            }
          : current
      );
    };

    const removeCustomSpecification = (key: string) => {
      const confirmed = window.confirm(
        ar
          ? `هل تريد حذف الخاصية "${key}"؟`
          : `Remove attribute "${key}"?`
      );

      if (!confirmed) return;

      setDraft((current) => {
        if (!current) return current;

        const nextSpecifications = {
          ...current.specifications
        };

        delete nextSpecifications[key];

        return {
          ...current,
          specifications: nextSpecifications
        };
      });
    };

    return (
      <Stack spacing={2}>
        <Typography variant="subtitle2">
          {ar ? 'الخصائص الفنية الإضافية' : 'Additional Technical Attributes'}
        </Typography>

        {customEntries.map(([key, value]) => (
          <Stack
            key={key}
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ sm: 'center' }}
          >
            {typeof value === 'boolean' ? (
              <TextField
                select
                fullWidth
                label={key}
                value={String(value)}
                onChange={(event) =>
                  updateCustomSpecification(
                    key,
                    event.target.value === 'true'
                  )
                }
              >
                <MenuItem value="true">
                  {ar ? 'نعم' : 'Yes'}
                </MenuItem>
                <MenuItem value="false">
                  {ar ? 'لا' : 'No'}
                </MenuItem>
              </TextField>
            ) : (
              <TextField
                fullWidth
                type={typeof value === 'number' ? 'number' : 'text'}
                label={key}
                value={value ?? ''}
                error={
                  typeof value === 'number' &&
                  !Number.isFinite(value)
                }
                helperText={
                  typeof value === 'number' &&
                  !Number.isFinite(value)
                    ? (ar ? 'رقم غير صالح' : 'Invalid number.')
                    : ''
                }
                onChange={(event) => {
                  const next = event.target.value;
                  if (typeof value === 'number') {
                    if (next === '') {
                      updateCustomSpecification(key, null);
                    } else {
                      const parsed = Number(next);
                      if (Number.isFinite(parsed)) {
                        updateCustomSpecification(key, parsed);
                      }
                    }
                  } else {
                    updateCustomSpecification(key, next);
                  }
                }}
              />
            )}
            <Button
              color="error"
              variant="outlined"
              onClick={() => removeCustomSpecification(key)}
            >
              {ar ? 'حذف' : 'Remove'}
            </Button>
          </Stack>
        ))}

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems={{ sm: 'flex-start' }}
        >
          <TextField
            fullWidth
            label={ar ? 'اسم الخاصية الجديدة' : 'New Attribute Name'}
            value={newSpecificationKey}
            error={Boolean(specificationError)}
            helperText={specificationError}
            onChange={(event) => {
              setNewSpecificationKey(event.target.value);
              setSpecificationError('');
            }}
          />
          <Button
            variant="outlined"
            onClick={addCustomSpecification}
          >
            {ar ? 'إضافة خاصية' : 'Add Attribute'}
          </Button>
        </Stack>
      </Stack>
    );
  };
  const renderEditableTechnical = () => {
    const selectedType = snapshot.assetTypes.find(
      (item) => item.id === draft?.assetTypeId
    );

    const selectedTemplate = snapshot.specificationTemplates.find(
      (item) =>
        item.id === selectedType?.specificationTemplateId &&
        item.categoryId === draft?.categoryId
    );

    if (!selectedTemplate) {
      return (
        <Stack spacing={2}>
          <Typography color="text.secondary">
            {ar
              ? 'لا يوجد قالب مواصفات مسجل لهذا النوع من المعدات'
              : 'No specification template is registered for this equipment type.'}
          </Typography>
          {renderCustomSpecifications([])}
        </Stack>
      );
    }

    return (
      <Stack spacing={2}>
        {fields(
      selectedTemplate.fields.map((definition) => {
        const currentValue = draft?.specifications[definition.key] ?? '';
        const validationMessage = specificationValidation(
          draft?.specifications[definition.key],
          definition.dataType,
          definition.required,
          definition.options ?? []
        );
        const label = ar ? definition.labelAr : definition.labelEn;
        const fullLabel = definition.unit
          ? `${label} (${definition.unit})`
          : label;

        const updateValue = (value: string | number | boolean | null) => {
          setDraft((current) =>
            current
              ? {
                  ...current,
                  specifications: {
                    ...current.specifications,
                    [definition.key]: value
                  }
                }
              : current
          );
        };

        if (definition.dataType === 'boolean') {
          return (
            <TextField
              key={definition.key}
              select
              fullWidth
              required={definition.required}
              label={fullLabel}
              error={Boolean(validationMessage)}
              helperText={validationMessage}
              value={
                currentValue === true
                  ? 'true'
                  : currentValue === false
                  ? 'false'
                  : ''
              }
              onChange={(event) =>
                updateValue(
                  event.target.value === ''
                    ? null
                    : event.target.value === 'true'
                )
              }
            >
              <MenuItem value="">
                {ar ? 'غير محدد' : 'Not specified'}
              </MenuItem>
              <MenuItem value="true">
                {ar ? 'نعم' : 'Yes'}
              </MenuItem>
              <MenuItem value="false">
                {ar ? 'لا' : 'No'}
              </MenuItem>
            </TextField>
          );
        }

        if (definition.dataType === 'select') {
          return (
            <TextField
              key={definition.key}
              select
              fullWidth
              required={definition.required}
              label={fullLabel}
              error={Boolean(validationMessage)}
              helperText={validationMessage}
              value={String(currentValue)}
              onChange={(event) => updateValue(event.target.value)}
            >
              <MenuItem value="">
                {ar ? 'اختر قيمة' : 'Select value'}
              </MenuItem>
              {typeof currentValue === 'string' &&
                currentValue !== '' &&
                !(definition.options ?? []).includes(currentValue) && (
                  <MenuItem value={currentValue}>
                    {currentValue} ({ar ? 'قيمة تاريخية' : 'Historical value'})
                  </MenuItem>
                )}
              {(definition.options ?? []).map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          );
        }

        if (definition.dataType === 'number') {
          return (
            <TextField
              key={definition.key}
              fullWidth
              type="number"
              required={definition.required}
              label={fullLabel}
              error={Boolean(validationMessage)}
              helperText={validationMessage}
              value={currentValue ?? ''}
              onChange={(event) => {
                const value = event.target.value;
                updateValue(value === '' ? null : Number(value));
              }}
            />
          );
        }

        return (
          <TextField
            key={definition.key}
            fullWidth
            type={definition.dataType === 'date' ? 'date' : 'text'}
            required={definition.required}
            label={fullLabel}
            error={Boolean(validationMessage)}
            helperText={validationMessage}
            InputLabelProps={{
              shrink: definition.dataType === 'date' || undefined
            }}
            value={
              definition.dataType === 'date'
                ? String(currentValue).slice(0, 10)
                : String(currentValue)
            }
            onChange={(event) => updateValue(event.target.value)}
          />
        );
      })
        )}
        {renderCustomSpecifications(
          selectedTemplate.fields.map((item) => item.key)
        )}
      </Stack>
    );
  };
  const renderSection = (record: AssetRecord) => {
    switch (section) {
      case 'general':
        if (mode !== 'view') {
          return renderEditableGeneral();
        }

        return fields([
          field('Asset Code', 'كود الأصل', record.code),
          field('Asset Name', 'اسم الأصل', record.name),
          field('Arabic Name', 'الاسم بالعربية', record.nameAr),
          field('Description', 'الوصف', record.description),
          field('Category', 'التصنيف',
            category ? (ar ? category.nameAr : category.nameEn) : undefined),
          field('Equipment Type', 'نوع المعدة',
            assetType ? (ar ? assetType.nameAr : assetType.nameEn) : undefined),
          field('Manufacturer', 'الشركة المصنعة', record.manufacturer),
          field('Model', 'الموديل', record.model),
          field('Serial Number', 'الرقم المسلسل', record.serialNumber),
          field('Supplier Reference', 'مرجع المورد', record.supplierId)
        ]);

      case 'technical': {
        if (mode !== 'view') {
          return renderEditableTechnical();
        }

        const entries = Object.entries(record.specifications);
        return entries.length
          ? fields(entries.map(([key, value]) => field(key, key, value)))
          : <Typography color="text.secondary">{t.missing}</Typography>;
      }

      case 'maintenance':
        if (mode !== 'view') {
          return renderEditableMaintenance();
        }

        return fields([
          field('Lifecycle State', 'حالة دورة الحياة', record.lifecycleState),
          field('Condition', 'الحالة الفنية', record.maintenance.condition),
          field('Criticality', 'درجة الأهمية', record.maintenance.criticality),
          field('Maintenance Strategy', 'استراتيجية الصيانة',
            record.maintenance.strategy),
          field('Last Inspection', 'آخر فحص',
            record.maintenance.lastInspectionAt),
          field('Next Inspection', 'الفحص القادم',
            record.maintenance.nextInspectionAt),
          field('Maintenance Team', 'فريق الصيانة',
            record.maintenance.maintenanceTeamId),
          field('Service Contract', 'عقد الخدمة',
            record.maintenance.serviceContractId)
        ]);

      case 'location':
        if (mode !== 'view') {
          return renderEditableLocation();
        }

        return fields([
          field('Facility', 'المنشأة', facility?.name),
          field('Location', 'الموقع', location?.name),
          field('Location Level', 'مستوى الموقع', location?.level),
          field('Installation Position', 'موضع التركيب',
            record.installationPosition),
          field('Registered Location ID', 'معرف الموقع',
            record.locationId)
        ]);

      case 'lifecycle':
        if (mode !== 'view') {
          return renderEditableLifecycle();
        }

        return fields([
          field('Acquisition Date', 'تاريخ الشراء', record.acquisitionAt),
          field('Installation Date', 'تاريخ التركيب', record.installedAt),
          field('Commissioning Date', 'تاريخ التشغيل', record.commissionedAt),
          field('Warranty Expiry', 'انتهاء الضمان', record.warrantyExpiresAt),
          field('Retirement Date', 'تاريخ الاستبعاد', record.retiredAt),
          field('Created At', 'تاريخ التسجيل', record.createdAt),
          field('Updated At', 'آخر تحديث', record.updatedAt)
        ]);

      case 'documents':
        return (
          <Typography color="text.secondary">
            {ar
              ? 'لم يتم ربط مستندات بهذا الأصل بعد.'
              : 'No documents are linked to this asset yet.'}
          </Typography>
        );

      case 'relationships':
        return fields([
          field('Parent Asset ID', 'الأصل الرئيسي', record.parentAssetId),
          field('Asset ID', 'معرف الأصل', record.id)
        ]);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: { height: 'min(88vh, 850px)' }
      }}
    >
      <DialogTitle dir={ar ? 'rtl' : 'ltr'}>
        <Stack spacing={1}>
          <Typography variant="h5" fontWeight={700}>
            {modeLabel}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {asset ? `${asset.code} - ${asset.name}` : t.noAsset}
          </Typography>
          <Chip
            label={mode === 'view' ? t.readOnly : modeNotice}
            size="small"
            variant="outlined"
            sx={{ alignSelf: 'flex-start' }}
          />
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent dividers dir={ar ? 'rtl' : 'ltr'}>
        <Stack spacing={2}>
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            {sections.map((item) => (
              <Button
                key={item}
                size="small"
                variant={section === item ? 'contained' : 'outlined'}
                onClick={() => setSection(item)}
              >
                {t[item]}
              </Button>
            ))}
          </Box>

          <Divider />

          {activeRecord
            ? renderSection(activeRecord)
            : <Typography>{t.noAsset}</Typography>}
        </Stack>
      </DialogContent>

      <DialogActions dir={ar ? 'rtl' : 'ltr'}>
        <Button onClick={onClose}>{t.close}</Button>
      </DialogActions>
    </Dialog>
  );
}