export type AssetLifecycleState =
  | 'in_stock'
  | 'installed'
  | 'in_service'
  | 'out_of_service'
  | 'retired'
  | 'disposed';

export type AssetCondition =
  | 'working'
  | 'degraded'
  | 'failed'
  | 'under_inspection'
  | 'unknown';

export type AssetCriticality =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export type MaintenanceStrategy =
  | 'corrective'
  | 'preventive'
  | 'predictive'
  | 'condition_based'
  | 'risk_based';

export interface AssetCategory {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  parentCategoryId?: string;
}

export interface AssetTypeDefinition {
  id: string;
  categoryId: string;
  code: string;
  nameEn: string;
  nameAr: string;
  specificationTemplateId?: string;
}

export type SpecificationValue =
  | string
  | number
  | boolean
  | null;

export type SpecificationDataType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'date'
  | 'select';

export interface AssetSpecificationField {
  key: string;
  labelEn: string;
  labelAr: string;
  dataType: SpecificationDataType;
  unit?: string;
  required: boolean;
  options?: string[];
}

export interface AssetSpecificationTemplate {
  id: string;
  name: string;
  categoryId: string;
  fields: AssetSpecificationField[];
}

export interface AssetMaintenanceProfile {
  strategy: MaintenanceStrategy;
  criticality: AssetCriticality;
  condition: AssetCondition;
  lastInspectionAt?: string;
  nextInspectionAt?: string;
  maintenanceTeamId?: string;
  serviceProviderId?: string;
  serviceContractId?: string;
}

export interface AssetDocument {
  id: string;
  assetId: string;
  filename: string;
  documentType:
    | 'manual'
    | 'drawing'
    | 'certificate'
    | 'warranty'
    | 'photo'
    | 'other';
  reference: string;
  uploadedAt: string;
}

export interface AssetRelationship {
  id: string;
  sourceAssetId: string;
  targetAssetId: string;
  relationshipType:
    | 'parent_child'
    | 'connected_to'
    | 'depends_on'
    | 'replaces';
}

export interface AssetRecord {
  id: string;
  code: string;
  name: string;
  nameAr?: string;
  description?: string;

  categoryId: string;
  assetTypeId: string;

  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  supplierId?: string;

  lifecycleState: AssetLifecycleState;
  maintenance: AssetMaintenanceProfile;

  facilityId: string;
  locationId: string;
  installationPosition?: string;

  parentAssetId?: string;

  acquisitionAt?: string;
  installedAt?: string;
  commissionedAt?: string;
  warrantyExpiresAt?: string;
  retiredAt?: string;

  specifications: Record<string, SpecificationValue>;

  createdAt: string;
  updatedAt: string;
}