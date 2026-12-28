import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react';

import type {
  AssetRecord,
  AssetCategory,
  AssetTypeDefinition,
  AssetSpecificationTemplate
} from './asset.types';
import type {
  FacilityRecord,
  LocationRecord
} from './location.types';
import type { AssetRegistrySnapshot } from './asset.registry';

export interface AssetRegistryContextValue {
  snapshot: AssetRegistrySnapshot;
  createAsset: (asset: AssetRecord) => void;
  updateAsset: (asset: AssetRecord) => void;
  deleteAsset: (assetId: string) => void;
  findAsset: (assetId: string) => AssetRecord | undefined;
  findLocation: (locationId: string) => LocationRecord | undefined;
  addCategory: (category: AssetCategory) => void;
  addAssetType: (assetType: AssetTypeDefinition) => void;
  addSpecificationTemplate: (template: AssetSpecificationTemplate) => void;
}

const now = new Date().toISOString();

const initialFacilities: FacilityRecord[] = [
  {
    id: 'FAC-DEFAULT',
    code: 'FAC-DEFAULT',
    name: 'Unassigned Facility',
    active: true
  }
];

const initialLocations: LocationRecord[] = [
  {
    id: 'LOC-MAIN-BUILDING',
    code: 'LOC-MAIN-BUILDING',
    name: 'Main Building',
    level: 'building',
    facilityId: 'FAC-DEFAULT',
    active: true
  },
  {
    id: 'LOC-UTILITY-BUILDING',
    code: 'LOC-UTILITY-BUILDING',
    name: 'Utility Building',
    level: 'building',
    facilityId: 'FAC-DEFAULT',
    active: true
  },
  {
    id: 'LOC-MECHANICAL-ROOM',
    code: 'LOC-MECHANICAL-ROOM',
    name: 'Mechanical Room',
    level: 'room',
    facilityId: 'FAC-DEFAULT',
    active: true
  }
];

const initialAssets: AssetRecord[] = [
  {
    id: '1',
    code: 'AST-001',
    name: 'Air Handling Unit',
    categoryId: 'HVAC',
    assetTypeId: 'AHU',
    lifecycleState: 'in_service',
    facilityId: 'FAC-DEFAULT',
    locationId: 'LOC-MAIN-BUILDING',
    maintenance: {
      strategy: 'preventive',
      criticality: 'medium',
      condition: 'working'
    },
    specifications: {},
    createdAt: now,
    updatedAt: now
  },
  {
    id: '2',
    code: 'AST-002',
    name: 'Emergency Generator',
    categoryId: 'ELECTRICAL',
    assetTypeId: 'GENERATOR',
    lifecycleState: 'out_of_service',
    facilityId: 'FAC-DEFAULT',
    locationId: 'LOC-UTILITY-BUILDING',
    maintenance: {
      strategy: 'corrective',
      criticality: 'high',
      condition: 'under_inspection'
    },
    specifications: {},
    createdAt: now,
    updatedAt: now
  },
  {
    id: '3',
    code: 'AST-003',
    name: 'Water Pump',
    categoryId: 'MECHANICAL',
    assetTypeId: 'PUMP',
    lifecycleState: 'in_service',
    facilityId: 'FAC-DEFAULT',
    locationId: 'LOC-MECHANICAL-ROOM',
    maintenance: {
      strategy: 'preventive',
      criticality: 'medium',
      condition: 'working'
    },
    specifications: {},
    createdAt: now,
    updatedAt: now
  }
];

const initialCategories: AssetCategory[] = [
  {
    id: 'HVAC',
    code: 'HVAC',
    nameEn: 'Heating, Ventilation and Air Conditioning',
    nameAr: '\u0627\u0644\u062a\u0643\u064a\u064a\u0641 \u0648\u0627\u0644\u062a\u0647\u0648\u064a\u0629'
  },
  {
    id: 'ELECTRICAL',
    code: 'ELECTRICAL',
    nameEn: 'Electrical Equipment',
    nameAr: '\u0627\u0644\u0645\u0639\u062f\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629'
  },
  {
    id: 'MECHANICAL',
    code: 'MECHANICAL',
    nameEn: 'Mechanical Equipment',
    nameAr: '\u0627\u0644\u0645\u0639\u062f\u0627\u062a \u0627\u0644\u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a\u0629'
  }
];

const initialSpecificationTemplates: AssetSpecificationTemplate[] = [
  {
    id: 'TPL-AHU',
    name: 'Air Handling Unit Specifications',
    categoryId: 'HVAC',
    fields: [
      {
        key: 'airflowCapacity',
        labelEn: 'Airflow Capacity',
        labelAr: 'Airflow Capacity',
        dataType: 'number',
        unit: 'm3/h',
        required: false
      },
      {
        key: 'motorPower',
        labelEn: 'Motor Power',
        labelAr: 'Motor Power',
        dataType: 'number',
        unit: 'kW',
        required: false
      },
      {
        key: 'filterType',
        labelEn: 'Filter Type',
        labelAr: 'Filter Type',
        dataType: 'text',
        required: false
      }
    ]
  },
  {
    id: 'TPL-GENERATOR',
    name: 'Generator Specifications',
    categoryId: 'ELECTRICAL',
    fields: [
      {
        key: 'ratedPower',
        labelEn: 'Rated Power',
        labelAr: 'Rated Power',
        dataType: 'number',
        unit: 'kW',
        required: false
      },
      {
        key: 'voltage',
        labelEn: 'Voltage',
        labelAr: 'Voltage',
        dataType: 'number',
        unit: 'V',
        required: false
      },
      {
        key: 'fuelType',
        labelEn: 'Fuel Type',
        labelAr: 'Fuel Type',
        dataType: 'select',
        options: ['diesel', 'natural_gas', 'gasoline', 'other'],
        required: false
      }
    ]
  },
  {
    id: 'TPL-PUMP',
    name: 'Pump Specifications',
    categoryId: 'MECHANICAL',
    fields: [
      {
        key: 'flowRate',
        labelEn: 'Flow Rate',
        labelAr: 'Flow Rate',
        dataType: 'number',
        unit: 'm3/h',
        required: false
      },
      {
        key: 'head',
        labelEn: 'Head',
        labelAr: 'Head',
        dataType: 'number',
        unit: 'm',
        required: false
      },
      {
        key: 'motorPower',
        labelEn: 'Motor Power',
        labelAr: 'Motor Power',
        dataType: 'number',
        unit: 'kW',
        required: false
      }
    ]
  }
];

const initialAssetTypes: AssetTypeDefinition[] = [
  {
    id: 'AHU',
    code: 'AHU',
    categoryId: 'HVAC',
    nameEn: 'Air Handling Unit',
    nameAr: 'Air Handling Unit',
    specificationTemplateId: 'TPL-AHU'
  },
  {
    id: 'GENERATOR',
    code: 'GENERATOR',
    categoryId: 'ELECTRICAL',
    nameEn: 'Generator',
    nameAr: 'Generator',
    specificationTemplateId: 'TPL-GENERATOR'
  },
  {
    id: 'PUMP',
    code: 'PUMP',
    categoryId: 'MECHANICAL',
    nameEn: 'Pump',
    nameAr: 'Pump',
    specificationTemplateId: 'TPL-PUMP'
  }
];

function normalized(value: string): string {
  return value.trim().toLowerCase();
}

function assertUniqueClassification(
  items: Array<{ id: string; code?: string }>,
  candidate: { id: string; code?: string }
): void {
  if (!candidate.id.trim()) {
    throw new Error('Classification ID is required');
  }

  if (items.some(item =>
    normalized(item.id) === normalized(candidate.id) ||
    (
      candidate.code !== undefined &&
      item.code !== undefined &&
      normalized(item.code) === normalized(candidate.code)
    )
  )) {
    throw new Error('Duplicate classification identifier or code');
  }
}

function validateTemplate(
  template: AssetSpecificationTemplate
): void {
  if (!template.name.trim()) {
    throw new Error('Template name is required');
  }

  const keys = new Set<string>();

  for (const field of template.fields) {
    const key = normalized(field.key);

    if (!key || keys.has(key)) {
      throw new Error('Duplicate or empty specification key');
    }

    if (!field.labelEn.trim() || !field.labelAr.trim()) {
      throw new Error('Specification labels are required');
    }

    if (!['text', 'number', 'boolean', 'date', 'select']
      .includes(field.dataType)) {
      throw new Error('Invalid specification data type');
    }

    if (field.dataType === 'select') {
      const options = field.options || [];
      const normalizedOptions = options.map(normalized);

      if (
        !options.length ||
        normalizedOptions.some(option => !option) ||
        new Set(normalizedOptions).size !== options.length
      ) {
        throw new Error('Invalid select options');
      }
    }

    keys.add(key);
  }
}
const initialSnapshot: AssetRegistrySnapshot = {
  assets: initialAssets,
  categories: initialCategories,
  assetTypes: initialAssetTypes,
  specificationTemplates: initialSpecificationTemplates,
  facilities: initialFacilities,
  locations: initialLocations
};

const AssetRegistryContext =
  createContext<AssetRegistryContextValue | undefined>(undefined);

export function AssetRegistryProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [snapshot, setSnapshot] =
    useState<AssetRegistrySnapshot>(initialSnapshot);

  const createAsset = useCallback((asset: AssetRecord) => {
    setSnapshot((current) => {
      if (
        current.assets.some(
          (item) =>
            item.id === asset.id ||
            item.code.toLowerCase() === asset.code.toLowerCase()
        )
      ) {
        throw new Error('Duplicate asset identifier or code');
      }

      return {
        ...current,
        assets: [...current.assets, asset]
      };
    });
  }, []);

  const updateAsset = useCallback((asset: AssetRecord) => {
    setSnapshot((current) => ({
      ...current,
      assets: current.assets.map((item) =>
        item.id === asset.id ? asset : item
      )
    }));
  }, []);

  const addCategory = useCallback((category: AssetCategory) => {
    setSnapshot(current => {
      assertUniqueClassification(current.categories, category);

      if (
        !category.code.trim() ||
        !category.nameEn.trim() ||
        !category.nameAr.trim()
      ) {
        throw new Error('Category code and names are required');
      }

      if (category.parentCategoryId) {
        if (category.parentCategoryId === category.id) {
          throw new Error('Category cannot parent itself');
        }

        if (!current.categories.some(
          item => item.id === category.parentCategoryId
        )) {
          throw new Error('Unknown parent category');
        }
      }

      return {
        ...current,
        categories: [...current.categories, { ...category }]
      };
    });
  }, []);

  const addSpecificationTemplate = useCallback(
    (template: AssetSpecificationTemplate) => {
      setSnapshot(current => {
        assertUniqueClassification(
          current.specificationTemplates,
          template
        );

        if (!current.categories.some(
          item => item.id === template.categoryId
        )) {
          throw new Error('Unknown template category');
        }

        validateTemplate(template);

        return {
          ...current,
          specificationTemplates: [
            ...current.specificationTemplates,
            {
              ...template,
              fields: template.fields.map(field => ({
                ...field,
                options: field.options ? [...field.options] : undefined
              }))
            }
          ]
        };
      });
    },
    []
  );

  const addAssetType = useCallback((assetType: AssetTypeDefinition) => {
    setSnapshot(current => {
      assertUniqueClassification(current.assetTypes, assetType);

      if (
        !assetType.code.trim() ||
        !assetType.nameEn.trim() ||
        !assetType.nameAr.trim()
      ) {
        throw new Error('Asset type code and names are required');
      }

      if (!current.categories.some(
        item => item.id === assetType.categoryId
      )) {
        throw new Error('Unknown asset category');
      }

      if (assetType.specificationTemplateId) {
        const template = current.specificationTemplates.find(
          item => item.id === assetType.specificationTemplateId
        );

        if (!template || template.categoryId !== assetType.categoryId) {
          throw new Error('Invalid asset type template reference');
        }
      }

      return {
        ...current,
        assetTypes: [...current.assetTypes, { ...assetType }]
      };
    });
  }, []);
  const deleteAsset = useCallback((assetId: string) => {
    setSnapshot((current) => ({
      ...current,
      assets: current.assets.filter(
        (asset) => asset.id !== assetId
      )
    }));
  }, []);

  const findAsset = useCallback(
    (assetId: string) =>
      snapshot.assets.find((asset) => asset.id === assetId),
    [snapshot.assets]
  );

  const findLocation = useCallback(
    (locationId: string) =>
      snapshot.locations.find(
        (location) => location.id === locationId
      ),
    [snapshot.locations]
  );

  const value = useMemo<AssetRegistryContextValue>(
    () => ({
      snapshot,
      createAsset,
      updateAsset,
      deleteAsset,
      findAsset,
      findLocation,
      addCategory,
      addAssetType,
      addSpecificationTemplate
    }),
    [
      snapshot,
      createAsset,
      updateAsset,
      deleteAsset,
      findAsset,
      findLocation,
      addCategory,
      addAssetType,
      addSpecificationTemplate
    ]
  );

  return (
    <AssetRegistryContext.Provider value={value}>
      {children}
    </AssetRegistryContext.Provider>
  );
}

export function useAssetRegistry(): AssetRegistryContextValue {
  const context = useContext(AssetRegistryContext);

  if (!context) {
    throw new Error(
      'useAssetRegistry must be used within AssetRegistryProvider'
    );
  }

  return context;
}